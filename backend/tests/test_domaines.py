"""Questions de travail, de foncier et d'affaires : des textes proches, sans conclure ;
hors sujet : abstention. Les violences ne changent pas.
    cd backend && python manage.py test tests.test_domaines
"""
import json

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from apps.api.services import service


@override_settings(IA_FOURNISSEUR='aucun')
class DomainesTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        service.cache_clear()
        self.version = service().cerveau.version

    def poser(self, texte, **contexte):
        corps = {'cerveau_version': self.version, 'texte': texte, 'contexte': contexte}
        r = self.client.post('/api/v1/analyser', data=json.dumps(corps), content_type='application/json')
        self.assertEqual(r.status_code, 200)
        return r.json()

    def test_travail(self):
        for question in ("Mon patron m'a licencié sans préavis après 5 ans de travail",
                         "Combien de temps dure la période d'essai d'un contrat de travail"):
            r = self.poser(question)
            self.assertEqual(r['statut'], 'hors_champ')
            self.assertEqual(r['domaine'], 'travail')
            self.assertTrue(1 <= len(r['a_verifier']) <= 5)
            self.assertIsNone(r['situation_id'])
            self.assertEqual(r['services'], [])
            self.assertTrue(r['a_valider'])

    def test_foncier(self):
        r = self.poser("Comment obtenir un arrêté de concession définitive sur un terrain rural")
        self.assertEqual(r['domaine'], 'foncier')

    def test_affaires(self):
        for question in ("Mon débiteur ne paie pas sa facture, comment recouvrer",
                         "Comment fonctionne une hypothèque ou un nantissement pour garantir un prêt"):
            self.assertEqual(self.poser(question)['domaine'], 'affaires')

    def test_les_articles_proposes_existent_et_se_lisent(self):
        r = self.poser("Combien de jours de congés payés par an")
        corps = {'cerveau_version': self.version, 'articles': r['a_verifier'], 'services': []}
        d = self.client.post('/api/v1/details', data=json.dumps(corps), content_type='application/json').json()
        self.assertEqual(len(d['articles']), len(r['a_verifier']))
        self.assertTrue(all(a['texte'] and a['a_valider'] for a in d['articles']))

    def test_hors_sujet_sans_domaine(self):
        for question in ("Recette du placali avec sauce graine", "Donne-moi un poème sur la mer",
                         "Comment installer Python sur Windows", "Quelle est la capitale de la Côte d'Ivoire"):
            r = self.poser(question)
            self.assertEqual(r['statut'], 'hors_champ', question)
            self.assertNotIn('domaine', r, question)

    def test_les_violences_gardent_leur_fiche(self):
        r = self.poser('Mon mari me frappe presque tous les soirs')
        self.assertEqual(r['statut'], 'reconnue')
        self.assertEqual(r['situation_id'], 'coups_conjoint')

    def test_refus_sur_une_question_de_travail(self):
        r = self.poser("Mon patron m'a licencié sans préavis après 5 ans de travail", refus=True)
        self.assertEqual(r['domaine'], 'travail')