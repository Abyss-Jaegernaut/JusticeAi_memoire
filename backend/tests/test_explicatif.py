"""Reponses explicatives : chaque point cite un article fourni avec un extrait exact, relu par une seconde lecture.
    cd backend && python manage.py test tests.test_explicatif
"""
import json
import re
from unittest import mock

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from apps.api.services import service
from apps.llm import explicatif
from apps.llm.fournisseur import FournisseurFactice

QUESTION = "Mon patron m'a licencié sans préavis après 5 ans de travail, ai-je droit à des indemnités ?"


def articles_de(demande):
    """[(id, premiers mots du texte)] des articles fournis dans la demande."""
    sortie = []
    for ligne in demande.split('\n'):
        m = re.match(r'^\[([^\]]+)\] .*? Texte : (.*)$', ligne)
        if m:
            sortie.append((m.group(1), ' '.join(m.group(2).split()[:9])))
    return sortie


def fabrique(extrait_faux=False, explication='Ce texte traite du sujet posé.', fidele=True, repond='oui'):
    def appeler(consignes, demande, schema):
        propres = schema['properties']
        if 'requetes' in propres:
            return {'requetes': ['indemnité de licenciement du travailleur']}
        if 'verdicts' in propres:
            refs = re.findall(r'^(p\d+|resume)\.', demande, flags=re.M)
            return {'verdicts': [{'ref': r, 'fidele': fidele, 'probleme': '' if fidele else 'dit plus que le texte'} for r in refs]}
        if 'repond' in propres:
            if repond == 'non':
                return {'repond': 'non', 'resume': '', 'points': [], 'non_traite': []}
            (i, debut) = articles_de(demande)[0]
            return {'repond': 'oui', 'resume': 'Selon ce texte, le sujet est encadré.', 'non_traite': ['les congés'],
                    'points': [{'id': i, 'extrait': 'phrase inventée qui ne figure nulle part' if extrait_faux else debut,
                                'explication': explication}]}
        return FournisseurFactice().analyser(consignes, demande, schema)
    return appeler


@override_settings(IA_FOURNISSEUR='factice')
class ReponsesExplicativesTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        service.cache_clear()
        self.version = service().cerveau.version

    def poser(self, texte, comportement):
        corps = {'cerveau_version': self.version, 'texte': texte}
        with mock.patch.object(FournisseurFactice, 'analyser', side_effect=comportement):
            r = self.client.post('/api/v1/analyser', data=json.dumps(corps), content_type='application/json')
        self.assertEqual(r.status_code, 200)
        return r.json()

    def test_explication_avec_extrait_exact(self):
        r = self.poser(QUESTION, fabrique())
        self.assertTrue(r['ia_utilisee'])
        ex = r['explicatif']
        self.assertEqual(len(ex['points']), 1)
        self.assertEqual(ex['points'][0]['id'], r['a_verifier'][0])
        self.assertEqual(ex['non_traite'], ['les congés'])
        self.assertIn('pas un avis juridique', r['explication'])
        self.assertTrue(r['a_valider'])

    def test_extrait_invente_ecarte(self):
        r = self.poser(QUESTION, fabrique(extrait_faux=True))
        self.assertNotIn('explicatif', r)

    def test_relecture_infidele_ecarte_le_point(self):
        r = self.poser(QUESTION, fabrique(fidele=False))
        self.assertNotIn('explicatif', r)

    def test_nombre_invente_ecarte(self):
        r = self.poser(QUESTION, fabrique(explication='Vous toucheriez 987654 francs.'))
        self.assertNotIn('explicatif', r)

    def test_l_ia_juge_que_rien_ne_repond(self):
        r = self.poser(QUESTION, fabrique(repond='non'))
        self.assertTrue(r['ia_utilisee'])
        self.assertNotIn('explicatif', r)
        self.assertEqual(r['a_verifier'], [])

    def test_panne_de_l_ia_rend_la_reponse_du_moteur(self):
        def panne(consignes, demande, schema):
            raise RuntimeError('panne')
        r = self.poser(QUESTION, panne)
        self.assertNotIn('explicatif', r)
        self.assertFalse(r['ia_utilisee'])


class OutilsTests(SimpleTestCase):
    ARTICLE = {'texte': "Le contrat stage-école n'est pas rémunéré. Toutefois, l'entreprise peut allouer une indemnité."}

    def test_citation_exacte(self):
        self.assertTrue(explicatif.citation_exacte("Le contrat stage-école n'est pas rémunéré.", self.ARTICLE))
        self.assertTrue(explicatif.citation_exacte("Le contrat stage-école … peut allouer une indemnité", self.ARTICLE))

    def test_citation_inexacte_ou_trop_courte(self):
        self.assertFalse(explicatif.citation_exacte("Le stagiaire est toujours payé.", self.ARTICLE))
        self.assertFalse(explicatif.citation_exacte("indemnité", self.ARTICLE))

    def test_morceaux_coupe_un_contrat_par_article(self):
        contrat = "CONTRAT DE STAGE\n\nEntre les soussignés : société et stagiaire, ci-après désignés.\n" + "".join(
            "Article %d - Clause\nLe stagiaire doit respecter la clause numéro %d du présent contrat.\n" % (n, n) for n in range(1, 8))
        self.assertGreaterEqual(len(explicatif.morceaux(contrat)), 7)
        self.assertEqual(explicatif.morceaux("Une question courte"), ["Une question courte"])
