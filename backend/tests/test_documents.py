"""Documents joints : lecture d'un fichier texte ou Word, refus des formats et tailles hors limites, et question posée sur un document."""
import io
import zipfile
from unittest import mock

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase

from apps.api import documents


def _docx(texte):
    tampon = io.BytesIO()
    with zipfile.ZipFile(tampon, 'w') as z:
        z.writestr('word/document.xml', '<w:document><w:body><w:p><w:r><w:t>%s</w:t></w:r></w:p></w:body></w:document>' % texte)
    return tampon.getvalue()


class DocumentsTests(SimpleTestCase):
    def setUp(self):
        patcher = mock.patch.object(documents, 'appel_autorise', return_value=True)
        patcher.start()
        self.addCleanup(patcher.stop)

    def envoyer(self, nom, contenu):
        return self.client.post('/api/v1/document', {'fichier': SimpleUploadedFile(nom, contenu)})

    def test_texte_brut_lu(self):
        r = self.envoyer('contrat.txt', 'Article 1 : le stagiaire ne perçoit aucune rémunération.'.encode('utf-8'))
        self.assertEqual(r.status_code, 200)
        self.assertIn('aucune rémunération', r.json()['texte'])
        self.assertFalse(r.json()['ocr'])

    def test_word_lu(self):
        r = self.envoyer('contrat.docx', _docx('Le salarié travaille cinquante heures par semaine'))
        self.assertEqual(r.status_code, 200)
        self.assertIn('cinquante heures', r.json()['texte'])

    def test_format_inconnu_refuse(self):
        r = self.envoyer('programme.exe', b'MZ\x90\x00\x03' + b'\x00' * 50)
        self.assertEqual(r.status_code, 415)

    def test_extension_trompeuse_refusee(self):
        # Un fichier qui se dit PDF mais n'en est pas un n'est jamais envoyé à l'OCR.
        r = self.envoyer('faux.pdf', b'ceci est du texte')
        self.assertEqual(r.status_code, 415)

    def test_fichier_trop_lourd(self):
        with mock.patch.object(documents, 'MAX_OCTETS', 100):
            r = self.envoyer('gros.txt', b'a' * 500)
        self.assertEqual(r.status_code, 413)

    def test_document_vide(self):
        r = self.envoyer('vide.txt', b'   \n  ')
        self.assertEqual(r.status_code, 422)

    def test_texte_tres_long_tronque(self):
        r = self.envoyer('long.txt', ('mot ' * 6000).encode('utf-8'))
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.json()['tronque'])
        self.assertLessEqual(len(r.json()['texte']), documents.MAX_TEXTE)


class AnalyserAvecDocumentTests(SimpleTestCase):
    def poster(self, corps):
        import json
        sante = self.client.get('/api/v1/sante').json()
        corps = {'cerveau_version': sante['cerveau_version'], 'pour': 'moi', 'contexte': {'reponses': {}}, **corps}
        return self.client.post('/api/v1/analyser', json.dumps(corps), content_type='application/json')

    def test_document_sans_question_accepte(self):
        r = self.poster({'texte': '', 'document': 'Le stagiaire ne perçoit aucune rémunération pendant six mois.'})
        self.assertEqual(r.status_code, 200)

    def test_ni_question_ni_document_refuse(self):
        self.assertEqual(self.poster({'texte': '  ', 'document': ''}).status_code, 413)

    def test_question_trop_longue_refusee(self):
        self.assertEqual(self.poster({'texte': 'a' * 2500}).status_code, 413)
