"""L'IA explique les textes proches des domaines sans fiche (travail, foncier, affaires),
sous contrôle : rien ne sort de ce qu'on lui a fourni.
    cd backend && python manage.py test tests.test_domaines_ia
"""
import json
import re
from unittest import mock

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from apps.api.services import service
from apps.llm.fournisseur import ErreurIA, FournisseurFactice

QUESTION = "Mon patron m'a licencié sans préavis après 5 ans de travail, ai-je droit à des indemnités ?"


def ids_de(demande):
    return re.findall(r'^\[([^\]]+)\]', demande, flags=re.M)


@override_settings(IA_FOURNISSEUR='factice')
class DomainesAvecIATests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        service.cache_clear()
        self.version = service().cerveau.version

    def poser(self, texte):
        corps = {'cerveau_version': self.version, 'texte': texte}
        r = self.client.post('/api/v1/analyser', data=json.dumps(corps), content_type='application/json')
        self.assertEqual(r.status_code, 200)
        return r.json()

    def avec_reponse(self, fabrique):
        return mock.patch.object(FournisseurFactice, 'analyser',
                                 side_effect=lambda consignes, demande, schema: fabrique(ids_de(demande)))

    def test_explication_ajoutee_et_domaine_garde(self):
        def fabrique(ids):
            # Le dernier article est jugé le plus pertinent : il doit passer en tête.
            return {'repond': 'oui', 'pertinents': [{'id': ids[-1], 'pourquoi': 'Ce texte traite du licenciement.'}],
                    'explication': 'Ces textes pourraient concerner votre licenciement. Un juriste pourra le confirmer.'}

        with self.avec_reponse(fabrique):
            r = self.poser(QUESTION)
        self.assertTrue(r['ia_utilisee'])
        self.assertEqual(r['domaine'], 'travail')
        self.assertTrue(r['a_valider'])
        self.assertEqual(r['statut'], 'hors_champ')
        self.assertIn('licenciement', r['pour_votre_cas'])
        self.assertEqual(len(r['pourquoi']), 1)
        self.assertEqual(list(r['pourquoi'])[0], r['a_verifier'][0])
        self.assertEqual(len(r['a_verifier']), len(set(r['a_verifier'])))

    def test_l_ia_peut_juger_que_les_textes_ne_repondent_pas(self):
        non = {'repond': 'non', 'pertinents': [], 'explication': 'Aucun texte ne correspond.'}
        with mock.patch.object(FournisseurFactice, 'analyser', return_value=non):
            r = self.poser(QUESTION)
        self.assertTrue(r['ia_utilisee'])
        self.assertNotIn('domaine', r)
        self.assertEqual(r['a_verifier'], [])

    def test_article_non_fourni_refuse(self):
        faux = {'repond': 'oui', 'pertinents': [{'id': 'article_invente', 'pourquoi': ''}], 'explication': 'Texte.'}
        with mock.patch.object(FournisseurFactice, 'analyser', return_value=faux):
            r = self.poser(QUESTION)
        self.assertFalse(r['ia_utilisee'])
        self.assertEqual(r['domaine'], 'travail')
        self.assertTrue(r['a_verifier'])

    def test_nombre_invente_refuse(self):
        def fabrique(ids):
            return {'repond': 'oui', 'pertinents': [{'id': ids[0], 'pourquoi': ''}],
                    'explication': 'Vous toucheriez 987654 francs.'}

        with self.avec_reponse(fabrique):
            r = self.poser(QUESTION)
        self.assertFalse(r['ia_utilisee'])
        self.assertNotIn('pour_votre_cas', r)

    def test_format_invalide_refuse(self):
        with mock.patch.object(FournisseurFactice, 'analyser', return_value={'repond': 'peut-etre'}):
            r = self.poser(QUESTION)
        self.assertFalse(r['ia_utilisee'])
        self.assertEqual(r['domaine'], 'travail')

    def test_panne_de_l_ia_rend_la_reponse_du_moteur(self):
        with mock.patch.object(FournisseurFactice, 'analyser', side_effect=ErreurIA('panne')):
            r = self.poser(QUESTION)
        self.assertFalse(r['ia_utilisee'])
        self.assertEqual(r['domaine'], 'travail')
        self.assertTrue(r['a_verifier'])

    def test_masquage_avant_envoi(self):
        vu = []

        def espion(consignes, demande, schema):
            vu.append(demande)
            raise ErreurIA('test')

        with mock.patch.object(FournisseurFactice, 'analyser', side_effect=espion):
            self.poser(QUESTION + ' Mon numéro : 07 08 09 10 11')
        self.assertTrue(vu)
        self.assertNotIn('07 08 09 10 11', vu[0])
