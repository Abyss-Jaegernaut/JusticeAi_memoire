"""Route /details : texte des articles et noms des services cités par une réponse."""
import json

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from apps.api.services import service


@override_settings(IA_FOURNISSEUR='aucun')
class DetailsTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        service.cache_clear()
        self.version = service().cerveau.version

    def demander(self, **corps):
        corps = {'cerveau_version': self.version, **corps}
        return self.client.post('/api/v1/details', data=json.dumps(corps), content_type='application/json')

    def test_renvoie_le_texte_et_les_noms(self):
        r = self.demander(articles=['ci_cp_art383'], services=['1308', 'commissariat'])
        self.assertEqual(r.status_code, 200)
        corps = r.json()
        self.assertEqual(corps['articles'][0]['id'], 'ci_cp_art383')
        self.assertTrue(corps['articles'][0]['texte'])
        self.assertEqual([s['id'] for s in corps['services']], ['1308', 'commissariat'])

    def test_ignore_les_identifiants_inconnus(self):
        corps = self.demander(articles=['n_importe_quoi'], services=['inconnu']).json()
        self.assertEqual(corps, {'articles': [], 'services': []})

    def test_refuse_une_autre_version_du_cerveau(self):
        r = self.client.post('/api/v1/details', data=json.dumps({'cerveau_version': 'autre'}),
                             content_type='application/json')
        self.assertEqual(r.status_code, 409)

    def test_limite_le_nombre_d_identifiants(self):
        self.assertEqual(self.demander(articles=['a'] * 21).status_code, 413)