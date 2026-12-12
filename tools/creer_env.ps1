# Cree backend\.env, le fichier de configuration local de JusticeAi (lu par config/settings.py), a partir d'un fichier de cles (celui d'AOCEDA).
# Les cles ne passent par aucun autre endroit : elles sont lues puis ecrites dans .env (ignore par git).
#
#   powershell -File tools\creer_env.ps1 -Cles "C:\chemin\aoceda_cles.txt"
#
# Ensuite, supprime ton fichier de cles si tu n'en as plus besoin.
param(
    [Parameter(Mandatory = $true)][string]$Cles,
    [string]$Sortie,
    [switch]$Forcer
)
$ErrorActionPreference = 'Stop'
if (-not $Sortie) {
    $scriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
    $Sortie = Join-Path (Join-Path (Split-Path -Parent $scriptDir) 'backend') '.env'
}
if ((Test-Path $Sortie) -and -not $Forcer) { throw "$Sortie existe deja : relance avec -Forcer pour le remplacer." }

$k = [ordered]@{}
foreach ($l in Get-Content -Encoding UTF8 $Cles) {
    if ($l -match '^\s*([A-Z0-9_]+)=(.*)$') { $k[$Matches[1]] = $Matches[2].Trim() }
}
function Aleatoire($n) {
    $b = New-Object byte[] $n
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
    ([Convert]::ToBase64String($b)).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}
$gemini = @('GEMINI_API_KEY', 'GEMINI_API_KEY_2', 'GEMINI_API_KEY_3', 'GEMINI_API_KEY_4') | Where-Object { $k[$_] } | ForEach-Object { $k[$_] }
$deepseek = if ($k['DEEPSEEK_MODEL']) { $k['DEEPSEEK_MODEL'] } else { 'deepseek-chat' }

$lignes = New-Object System.Collections.Generic.List[string]
$lignes.Add('# Fichier local, ignore par git. Ne jamais le copier dans un message ni dans le depot.')
$lignes.Add('# --- Django et base locale (valeurs de developpement generees) ---')
$lignes.Add('DJANGO_SECRET_KEY=' + (Aleatoire 48))
$lignes.Add('DJANGO_DEBUG=1')
$lignes.Add('DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost')
$lignes.Add('POSTGRES_DB=justiceai')
$lignes.Add('POSTGRES_USER=justiceai')
$lignes.Add('POSTGRES_PASSWORD=' + (Aleatoire 24))
$lignes.Add('POSTGRES_HOST=127.0.0.1')
$lignes.Add('POSTGRES_PORT=5434')
$lignes.Add('# --- IA de reponse : Gemini d''abord, DeepSeek en secours ---')
$lignes.Add('IA_FOURNISSEUR=gemini')
$lignes.Add('IA_MODELE=gemini-3.5-flash-lite')
$lignes.Add('IA_CLE=' + ($gemini -join ','))
$lignes.Add('IA_DELAI_S=15')
$lignes.Add('IA_SECOURS_FOURNISSEUR=openai_compatible')
$lignes.Add('IA_SECOURS_MODELE=' + $deepseek)
$lignes.Add('IA_SECOURS_CLE=' + $k['DEEPSEEK_API_KEY'])
$lignes.Add('IA_SECOURS_URL=https://api.deepseek.com')
$lignes.Add('# --- Cles reprises d''AOCEDA (assistant, Live, voix) ---')
foreach ($nom in $k.Keys) {
    if ($nom -in 'EMAIL_PORT', 'DEFAULT_FROM_EMAIL') { continue }
    $lignes.Add("$nom=$($k[$nom])")
}
[System.IO.File]::WriteAllText($Sortie, (($lignes -join "`n") + "`n"), (New-Object System.Text.UTF8Encoding($false)))
Write-Host ('.env ecrit : {0} lignes, {1} cle(s) Gemini, {2} cle(s) au total.' -f $lignes.Count, @($gemini).Count, $k.Count)
