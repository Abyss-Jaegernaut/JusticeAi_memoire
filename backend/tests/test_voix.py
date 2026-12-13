"""Voix : transcription d'un enregistrement et lecture d'une réponse (Gemini simulé, aucun appel réseau)."""
import base64
import io
import wave
import tempfile
from unittest import mock

from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase, override_settings

from apps.api import voix


def _wav(secondes, cadence=16000):
    tampon = io.BytesIO()
    with wave.open(tampon, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(cadence)
        w.writeframes(b'\x00\x00' * int(cadence * secondes))
    return tampon.getvalue()


def _texte(t):
    return {'candidates': [{'content': {'parts': [{'text': t}]}}]}


def _audio(pcm):
    return {'candidates': [{'content': {'parts': [{'inlineData': {
        'mimeType': 'audio/L16;codec=pcm;rate=24000', 'data': base64.b64encode(pcm).decode()}}]}}]}


@override_settings(VOIX_CLE='cle-a,cle-b', VOIX_LIMITE_PAR_JOUR=1000, VOIX_PIPER_MODELE='')
class VoixTests(SimpleTestCase):
    def setUp(self):
        voix._gemini_muet[0] = 0.0
        cache.clear()
        dossier = tempfile.TemporaryDirectory()
        self.addCleanup(dossier.cleanup)
        reglage = override_settings(VOIX_CACHE_DIR=dossier.name)
        reglage.enable()
        self.addCleanup(reglage.disable)
        p = mock.patch.object(voix, 'appel_autorise', return_value=True)
        p.start()
        self.addCleanup(p.stop)

    def dicter(self, contenu, nom='question.wav'):
        return self.client.post('/api/v1/voix/transcrire', {'fichier': SimpleUploadedFile(nom, contenu)})

    def lire(self, texte):
        return self.client.post('/api/v1/voix/lire', {'texte': texte}, content_type='application/json')

    # --- transcrire
    def test_transcription_rendue(self):
        with mock.patch.object(voix, '_poster', return_value=_texte('  « Mon patron ne me paie pas. »  ')) as p:
            r = self.dicter(_wav(2))
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()['texte'], 'Mon patron ne me paie pas.')
        corps = p.call_args[0][2]
        self.assertEqual(corps['contents'][0]['parts'][1]['inlineData']['mimeType'], 'audio/wav')

    def test_silence_refuse(self):
        with mock.patch.object(voix, '_poster', return_value=_texte('[aucune parole]')):
            r = self.dicter(_wav(1))
        self.assertEqual(r.status_code, 422)

    def test_format_inconnu_refuse(self):
        r = self.dicter(b'MZ\x90\x00' + b'\x00' * 200, 'virus.wav')
        self.assertEqual(r.status_code, 415)

    def test_trop_long_refuse(self):
        with mock.patch.object(voix, '_poster') as p:
            r = self.dicter(_wav(90))
        self.assertEqual(r.status_code, 413)
        p.assert_not_called()

    def test_trop_lourd_refuse(self):
        r = self.dicter(b'RIFF\x00\x00\x00\x00WAVE' + b'\x00' * (voix.MAX_OCTETS + 10))
        self.assertEqual(r.status_code, 413)

    def test_cle_en_panne_on_passe_a_la_suivante(self):
        erreurs = [voix.ErreurVoix('code HTTP 429'), _texte('Bonjour')]

        def faux(modele, cle, corps, delai):
            suite = erreurs.pop(0)
            if isinstance(suite, Exception):
                raise suite
            return suite
        with mock.patch.object(voix, '_poster', side_effect=faux) as p:
            r = self.dicter(_wav(1))
        self.assertEqual(r.status_code, 200)
        self.assertEqual(p.call_count, 2)
        self.assertNotEqual(p.call_args_list[0][0][1], p.call_args_list[1][0][1])

    def test_toutes_les_cles_en_panne_message_sans_cle(self):
        with mock.patch.object(voix, '_poster', side_effect=voix.ErreurVoix('code HTTP 429')):
            r = self.dicter(_wav(1))
        self.assertEqual(r.status_code, 502)
        self.assertNotIn('cle-', r.content.decode())

    def test_demande_refusee_ne_boucle_pas_sur_les_cles(self):
        with mock.patch.object(voix, '_poster', side_effect=voix.ErreurVoix('code HTTP 400')) as p:
            self.dicter(_wav(1))
        self.assertEqual(p.call_count, 1)

    @override_settings(VOIX_LIMITE_PAR_JOUR=1)
    def test_plafond_du_jour(self):
        with mock.patch.object(voix, '_poster', return_value=_texte('Bonjour')):
            self.assertEqual(self.dicter(_wav(1)).status_code, 200)
            self.assertEqual(self.dicter(_wav(1)).status_code, 429)

    @override_settings(VOIX_CLE='', IA_FOURNISSEUR='aucun')
    def test_sans_cle_indisponible(self):
        self.assertEqual(self.dicter(_wav(1)).status_code, 503)
        self.assertEqual(self.lire('Bonjour').status_code, 503)

    # --- lire
    def test_lecture_rend_un_wav(self):
        with mock.patch.object(voix, '_poster', return_value=_audio(b'\x01\x00' * 2400)) as p:
            r = self.lire('Le salarié a droit à un préavis.')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r['Content-Type'], 'audio/wav')
        with wave.open(io.BytesIO(r.content)) as w:
            self.assertEqual(w.getframerate(), 24000)
            self.assertEqual(w.getnframes(), 2400 + 1440)  # 60 ms de silence ajoutés pour finir proprement
        self.assertEqual(p.call_args[0][2]['generationConfig']['responseModalities'], ['AUDIO'])

    def test_lecture_ne_lit_ni_mise_en_forme_ni_identifiants(self):
        with mock.patch.object(voix, '_poster', return_value=_audio(b'\x00\x00' * 10)) as p:
            self.lire('**Préavis** : voir [le Code](http://x.y) et ci-code-travail-2015#article-39.\n- un mois')
        lu = p.call_args[0][2]['contents'][0]['parts'][0]['text']
        self.assertNotIn('*', lu)
        self.assertNotIn('http', lu)
        self.assertNotIn('ci-code', lu)
        self.assertIn('Préavis', lu)
        self.assertIn('un mois', lu)

    def test_lecture_longue_coupee_a_une_phrase(self):
        long = 'Phrase de test numéro un. ' * 200
        with mock.patch.object(voix, '_poster', return_value=_audio(b'\x00\x00' * 10)) as p:
            self.lire(long)
        lu = p.call_args[0][2]['contents'][0]['parts'][0]['text']
        self.assertLessEqual(len(lu), voix.MAX_LECTURE)
        self.assertTrue(lu.endswith('.'))

    def test_lecture_texte_vide_refusee(self):
        self.assertEqual(self.lire('**  **').status_code, 422)

    def test_lecture_echec_message_propre(self):
        with mock.patch.object(voix, '_poster', side_effect=voix.ErreurVoix('code HTTP 500')):
            r = self.lire('Bonjour tout le monde')
        self.assertEqual(r.status_code, 502)

    def test_voix_locale_quand_gemini_refuse(self):
        voix._gemini_muet[0] = 0.0
        pcm = b'\x10\x00' * 4000
        with mock.patch.object(voix, '_poster', side_effect=voix.ErreurVoix('code HTTP 429')), \
                mock.patch.object(voix, '_piper', return_value=(pcm, 22050)) as piper:
            r = self.lire('Voici la réponse.')
            self.assertEqual(r.status_code, 200)
            self.assertEqual(r['Content-Type'], 'audio/wav')
            # Gemini est mis de côté : la lecture suivante ne le rappelle pas, et la voix locale rejouée vient du disque.
            r2 = self.lire('Voici la réponse.')
            self.assertEqual(r2.status_code, 200)
            self.assertEqual(piper.call_count, 1)
        voix._gemini_muet[0] = 0.0

    def test_lecture_rejouee_depuis_le_disque(self):
        with mock.patch.object(voix, '_poster', return_value=_audio(b'\x01\x00' * 2400)) as p:
            premiere = self.lire('Bonjour, je suis Libra.')
            seconde = self.lire('Bonjour, je suis Libra.')
        self.assertEqual(premiere.status_code, 200)
        self.assertEqual(seconde.status_code, 200)
        self.assertEqual(premiere.content, seconde.content)
        self.assertEqual(p.call_count, 1)  # la seconde lecture n'a pas appelé Gemini

    def test_rafale_de_bruit_de_fin_retiree(self):
        import array
        import math
        cadence = 24000
        parole = array.array('h', (int(4000 * math.sin(2 * math.pi * 200 * i / cadence)) + 300 for i in range(cadence)))
        calme = array.array('h', [20] * (cadence // 20))
        rafale = array.array('h', ([28000, 25000] * (cadence // 12)) + [0] * 720 + ([27000, 26000] * (cadence // 20)))
        propre = voix._nettoyer_pcm((parole + calme + rafale).tobytes(), cadence)
        x = array.array('h')
        x.frombytes(propre)
        self.assertLess(len(x), len(parole) + len(calme) + cadence // 10 + cadence // 15)
        fin = x[-cadence // 10:]
        self.assertLess(max(abs(v) for v in fin), 500)  # la rafale (~25000) a disparu
        self.assertLess(abs(sum(x[:cadence // 2]) // (cadence // 2)), 200)  # décalage continu retiré
