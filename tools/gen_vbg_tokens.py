"""Genere frontend/design/vbg-tokens.css a partir du design system Flutter de Mon juriste (VBG).

Source de verite : le code Dart (pas DESIGN.md, qui est en retard sur le code, ex. ivoryText sombre F4F3EC).
Usage : python scripts/design/gen_vbg_tokens.py <dossier_VBG> <fichier_sortie.css>
"""
import re
import sys
from pathlib import Path

src = Path(sys.argv[1]) / 'lib' / 'design_system' / 'tokens'
out = Path(sys.argv[2])

def kebab(nom):
    return re.sub(r'(?<=[a-z])(?=[A-Z0-9])', '-', nom).lower()

def css_couleur(hexa):
    h = hexa.upper().replace('0X', '')
    a, r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4, 6))
    if a == 255:
        return '#%02X%02X%02X' % (r, g, b)
    return 'rgba(%d, %d, %d, %s)' % (r, g, b, ('%.3f' % (a / 255)).rstrip('0').rstrip('.'))

palette = (src / 'app_palette.dart').read_text(encoding='utf-8')
def bloc(nom):
    m = re.search(r'static const AppPalette %s = AppPalette\((.*?)\n  \);' % nom, palette, re.S)
    return dict(re.findall(r'(\w+): Color\((0x[0-9A-Fa-f]{8})\)', m.group(1)))
sombre, clair = bloc('dark'), bloc('light')
assert sombre.keys() == clair.keys() and len(sombre) == 31, len(sombre)

colors = (src / 'app_colors.dart').read_text(encoding='utf-8')
fixes = re.findall(r'static const Color (\w+) = Color\((0x[0-9A-Fa-f]{8})\);', colors)
notes = re.search(r'decoyNoteColors = <Color>\[(.*?)\];', colors, re.S).group(1)
notes = re.findall(r'Color\((0x[0-9A-Fa-f]{8})\)', notes)

L = []
L.append('/* Genere par scripts/design/gen_vbg_tokens.py depuis lib/design_system/tokens (Flutter, Mon juriste). Ne pas editer a la main. */')
L.append('')
for pol in ('NotoSans:Regular:400', 'NotoSans:Medium:500', 'NotoSans:SemiBold:600', 'NotoSans:Bold:700',
            'NotoSerif:Regular:400', 'NotoSerif:SemiBold:600', 'NotoSerif:Bold:700'):
    fam, nom, poids = pol.split(':')
    L.append("@font-face { font-family: '%s'; font-weight: %s; font-style: normal; font-display: swap; src: url('/fonts/%s-%s.ttf') format('truetype'); }" % (fam, poids, fam, nom))
L.append('')
def theme(selecteur, valeurs):
    L.append('%s {' % selecteur)
    for k, v in valeurs.items():
        L.append('  --mj-%s: %s;' % (kebab(k), css_couleur(v)))
    L.append('}')
    L.append('')
theme(':root, [data-theme="dark"]', sombre)
theme('[data-theme="light"]', clair)
L.append(':root {')
L.append('  color-scheme: dark;')
L.append('  /* Couleurs fixes (eau, leurres : independantes du theme) */')
for k, v in fixes:
    L.append('  --mj-%s: %s;' % (kebab(k), css_couleur(v)))
for i, v in enumerate(notes):
    L.append('  --mj-decoy-note-color-%d: %s;' % (i, css_couleur(v)))
L += [
    '',
    '  /* AppRadii */',
    '  --mj-radius-pill: 999px; --mj-radius-input-card-compact: 28px; --mj-radius-input-card: 32px;',
    '  --mj-radius-sheet-top: 20px; --mj-radius-card: 16px; --mj-radius-row: 10px;',
    '',
    '  /* AppSpacing (grille de 4) */',
    '  --mj-space-xs: 4px; --mj-space-sm: 8px; --mj-space-md: 12px; --mj-space-lg: 16px;',
    '  --mj-space-xl: 20px; --mj-space-xxl: 24px; --mj-space-xxxl: 32px; --mj-touch-min: 48px;',
    '  --mj-margin-x: 20px; --mj-input-card-margin: 12px;',
    '',
    '  /* AppTypography */',
    "  --mj-font-sans: 'NotoSans', system-ui, sans-serif; --mj-font-serif: 'NotoSerif', Georgia, serif;",
    '',
    '  /* AppMotion */',
    '  --mj-dur-route: 220ms; --mj-dur-drawer: 260ms; --mj-dur-sheet: 280ms; --mj-dur-sheet-inner: 220ms;',
    '  --mj-dur-mic-wave: 2400ms; --mj-dur-reduced: 120ms; --mj-ease: cubic-bezier(0.215, 0.61, 0.355, 1);',
    '}',
    '@media (max-width: 374.98px) { :root { --mj-margin-x: 16px; } }',
    '@media (max-width: 359.98px) { :root { --mj-radius-input-card: 28px; --mj-input-card-margin: 8px; } }',
    '[data-theme="light"] { color-scheme: light; }',
    '',
    "/* Styles de texte (AppTypography). Tailles en px = sp Flutter a l'echelle 1. */",
    '.mj-hero-serif { font-family: var(--mj-font-serif); font-size: 28px; line-height: 1.25; font-weight: 400; color: var(--mj-ivory-text); }',
    '@media (max-width: 359.98px) { .mj-hero-serif { font-size: 24px; } }',
    '.mj-page-title { font-family: var(--mj-font-sans); font-size: 22px; line-height: 1.28; font-weight: 600; color: var(--mj-ivory-text); }',
    '.mj-question-title { font-family: var(--mj-font-sans); font-size: 22px; line-height: 1.32; font-weight: 600; color: var(--mj-ivory-text); }',
    '.mj-title-medium { font-family: var(--mj-font-sans); font-size: 18px; line-height: 1.3; font-weight: 600; color: var(--mj-ivory-text); }',
    '.mj-section-header { font-family: var(--mj-font-sans); font-size: 14px; line-height: 1.35; font-weight: 500; letter-spacing: 0.2px; color: var(--mj-secondary-text); }',
    '.mj-body { font-family: var(--mj-font-sans); font-size: 16px; line-height: 1.45; font-weight: 400; color: var(--mj-ivory-text); }',
    '.mj-body-youth-small { font-family: var(--mj-font-sans); font-size: 18px; line-height: 1.5; font-weight: 400; color: var(--mj-ivory-text); }',
    '.mj-body-secondary { font-family: var(--mj-font-sans); font-size: 16px; line-height: 1.45; font-weight: 400; color: var(--mj-secondary-text); }',
    '.mj-body-small { font-family: var(--mj-font-sans); font-size: 14px; line-height: 1.45; font-weight: 400; color: var(--mj-secondary-text); }',
    '.mj-label-medium { font-family: var(--mj-font-sans); font-size: 14px; line-height: 1.25; font-weight: 500; color: var(--mj-ivory-text); }',
    '.mj-button-label { font-family: var(--mj-font-sans); font-size: 15px; line-height: 1.2; font-weight: 600; color: var(--mj-on-primary-action); }',
    '.mj-prototype-footer { font-family: var(--mj-font-sans); font-size: 11.5px; line-height: 1.35; font-weight: 400; color: var(--mj-secondary-text); }',
    '',
]
out.write_text('\n'.join(L), encoding='utf-8')
print('ecrit', out, len(L), 'lignes;', len(sombre), 'roles par theme;', len(fixes), 'couleurs fixes;', len(notes), 'couleurs de notes')