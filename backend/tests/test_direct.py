"""Réponse directe : l'assistant répond à la question et cite ses sources, sous contrôle des extraits et des articles.
    cd backend && python manage.py test tests.test_direct
"""
import json
import re
from unittest import mock

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from apps.api.services import service
from apps.llm import direct
from apps.llm.fournisseur import ErreurIA, FournisseurFactice

QUESTION = "Mon patron m'a licencié sans préavis après 5 ans de travail, ai-je droit à des indemnités ?"


def articles_de(demande):
    sortie = []
    for ligne in demande.split('\n'):
        m = re.match(r'^\[([^\]]+)\] (.*?), (.*?)\. Texte : (.*)$', ligne)
        if m:
            sortie.append({'id': m.group(1), 'reference': m.group(3), 'debut': ' '.join(m.group(4).split()[:9])})
    return sortie


def fabrique(reponse=None, extrait_faux=False):
    def appeler(consignes, demande, schema):
        propres = schema['properties']
        if 'requetes' in propres:
            return {'requetes': ['indemnité de licenciement du travailleur']}
        if 'reponse' in propres:
            a = articles_de(demande)[0]
            return {'reponse': reponse or "Oui, vous pourriez avoir droit à une indemnité [1]. Voyez un juriste si besoin.",
                    'sources': [{'id': a['id'], 'extrait': 'phrase inventée qui ne figure nulle part' if extrait_faux else a['debut']}]}
        return FournisseurFactice().analyser(consignes, demande, schema)
    return appeler


@override_settings(IA_FOURNISSEUR='factice')
class ReponseDirecteTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        service.cache_clear()
        self.version = service().cerveau.version

    def poser(self, comportement, texte=QUESTION, historique=None, vocal=False):
        corps = {'cerveau_version': self.version, 'texte': texte}
        if vocal:
            corps['vocal'] = True
        if historique:
            corps['historique'] = historique
        with mock.patch.object(FournisseurFactice, 'analyser', side_effect=comportement):
            r = self.client.post('/api/v1/analyser', data=json.dumps(corps), content_type='application/json')
        self.assertEqual(r.status_code, 200)
        return r.json()

    def test_l_assistant_repond_et_cite_son_article(self):
        r = self.poser(fabrique())
        self.assertTrue(r['ia_utilisee'])
        self.assertIn('Oui, vous pourriez', r['direct']['texte'])
        self.assertIn('[1]', r['direct']['texte'])
        self.assertEqual(len(r['direct']['sources']), 1)

    def test_extrait_invente_non_montre_mais_l_article_reste_cite(self):
        r = self.poser(fabrique(extrait_faux=True))
        self.assertEqual(len(r['direct']['sources']), 1)
        self.assertEqual(r['direct']['sources'][0]['extrait'], '')
        self.assertIn('Oui, vous pourriez', r['direct']['texte'])

    def test_article_non_retrouve_jamais_cite(self):
        def appeler(consignes, demande, schema):
            if 'reponse' in schema['properties']:
                return {'reponse': 'Vous avez des droits [1].', 'sources': [{'id': 'article_invente', 'extrait': 'Un texte qui n existe pas.'}]}
            return fabrique()(consignes, demande, schema)
        r = self.poser(appeler)
        self.assertEqual(r['direct']['sources'], [])
        self.assertNotIn('[1]', r['direct']['texte'])

    def test_phrase_qui_nomme_un_article_inconnu_retiree(self):
        r = self.poser(fabrique("Vous avez des droits. L'article 99999 prévoit un montant. Consultez un juriste."))
        self.assertNotIn('99999', r['direct']['texte'])
        self.assertIn('Vous avez des droits.', r['direct']['texte'])
        self.assertIn('Consultez un juriste.', r['direct']['texte'])

    def test_sortie_inutilisable_retombe_sur_l_ancien_parcours(self):
        r = self.poser(lambda c, d, s: {'repond': 'peut-etre'})
        self.assertNotIn('direct', r)

    def test_panne_de_l_ia_rend_la_reponse_du_moteur(self):
        r = self.poser(ErreurIA('panne'))
        self.assertNotIn('direct', r)
        self.assertFalse(r['ia_utilisee'])

    def test_la_conversation_precedente_est_transmise(self):
        vus = []

        def appeler(consignes, demande, schema):
            if 'reponse' in schema['properties']:
                vus.append(demande)
            return fabrique()(consignes, demande, schema)

        historique = [{'role': 'moi', 'texte': QUESTION}, {'role': 'ia', 'texte': 'Oui, sous conditions.'}]
        r = self.poser(appeler, texte='Et si c\'était un CDD ?', historique=historique)
        self.assertIn('direct', r)
        self.assertIn("Conversation jusqu'ici", vus[0])
        self.assertIn('licencié sans préavis', vus[0])

    def test_question_hors_sujet_refusee_sans_source_ni_rappel(self):
        appels = []

        def appeler(consignes, demande, schema):
            if 'reponse' in schema['properties']:
                appels.append(demande)
                a = articles_de(demande)
                faux = [{'id': a[0]['id'], 'extrait': a[0]['debut']}] if a else []
                return {'reponse': "Cela ne fait pas partie de mes compétences [1]. Je réponds aux questions de droit ivoirien.",
                        'hors_sujet': True, 'sources': faux}
            return fabrique()(consignes, demande, schema)
        r = self.poser(appeler, texte="Entre Naruto et Sasuke, qui est le plus fort ?")
        self.assertEqual(len(appels), 1)
        self.assertEqual(r['direct']['sources'], [])
        self.assertNotIn('[1]', r['direct']['texte'])
        self.assertIn('pas partie de mes compétences', r['direct']['texte'])

    def test_reponse_sans_source_est_redemandee_une_fois(self):
        appels = []

        def appeler(consignes, demande, schema):
            if 'reponse' in schema['properties']:
                appels.append(demande)
                if len(appels) == 1:
                    return {'reponse': 'Vous avez des droits.', 'sources': []}
            return fabrique()(consignes, demande, schema)
        r = self.poser(appeler)
        self.assertEqual(len(appels), 2)
        self.assertIn('Rappel', appels[1])
        self.assertEqual(len(r['direct']['sources']), 1)

    def test_mode_vocal_reponse_courte_sans_reformulation(self):
        appels = []

        def appeler(consignes, demande, schema):
            appels.append((consignes, tuple(schema['properties'])))
            return fabrique()(consignes, demande, schema)
        r = self.poser(appeler, vocal=True)
        self.assertFalse(any('requetes' in props for _, props in appels))
        self.assertTrue(appels and all(direct.CONSIGNE_VOCALE in c for c, _ in appels))
        self.assertIn('Oui, vous pourriez', r['direct']['texte'])


class OutilsDirectTests(SimpleTestCase):
    PERMIS = {'a1': {'reference': 'Article 13.12', 'texte': "Le contrat stage-école n'est pas rémunéré. Toutefois, l'entreprise peut allouer une indemnité."}}

    def test_marqueurs_renumerotes_quand_une_source_tombe(self):
        sortie = {'reponse': 'Un [1] puis deux [2].', 'sources': [
            {'id': 'inconnu', 'extrait': 'Le contrat stage-école n\'est pas rémunéré.'},
            {'id': 'a1', 'extrait': "Le contrat stage-école n'est pas rémunéré."}]}
        ok = direct.valider(sortie, self.PERMIS)
        self.assertEqual(ok['texte'], 'Un puis deux [1].')
        self.assertEqual([s['id'] for s in ok['sources']], ['a1'])

    def test_morceau_d_annonces_du_journal_officiel_jamais_propose(self):
        service.cache_clear()
        i = 'pc-decret-2019-118-formation-professionnelle-par-apprentis-e3c005#b2-article-6'
        self.assertIn('PARTIE NON OFFICIELLE', service().cerveau.article[i]['texte'])
        sortie = direct.candidats(service(), 'créer une association récépissé préfecture', [], [i])
        self.assertNotIn(i, sortie)

    def test_marqueur_au_dela_des_sources_gardees_retire(self):
        permis = {'a%d' % i: {'reference': 'Article %d' % i, 'texte': 'Texte %d.' % i} for i in range(1, 8)}
        sortie = {'reponse': ' '.join('Point [%d].' % i for i in range(1, 8)),
                  'sources': [{'id': 'a%d' % i, 'extrait': ''} for i in range(1, 8)]}
        ok = direct.valider(sortie, permis)
        self.assertEqual(len(ok['sources']), direct.SOURCES_MAX)
        self.assertNotIn('[6]', ok['texte'])
        self.assertNotIn('[7]', ok['texte'])
        self.assertIn('[5]', ok['texte'])

    def test_marqueur_avec_identifiant_converti_en_numero(self):
        sortie = {'reponse': "Le stage n'est pas rémunéré [a1].", 'sources': []}
        ok = direct.valider(sortie, self.PERMIS)
        self.assertEqual(ok['texte'], "Le stage n'est pas rémunéré [1].")
        self.assertEqual(ok['sources'], [{'id': 'a1', 'extrait': ''}])

    def test_marqueur_a_plusieurs_identifiants(self):
        permis = {**self.PERMIS, 'b2': {'reference': 'Article 39', 'texte': "L'indemnité est due après une durée de service suffisante."}}
        ok = direct.valider({'reponse': "Vous avez droit à des indemnités [a1, b2, b9-article-4] et [CDD, CDI] restent.", 'sources': []}, permis)
        self.assertEqual(ok['texte'], "Vous avez droit à des indemnités [1][2] et [CDD, CDI] restent.")
        self.assertEqual([s['id'] for s in ok['sources']], ['a1', 'b2'])

    def test_identifiant_inconnu_retire(self):
        ok = direct.valider({'reponse': 'Un droit [pc-inconnu#article-3] existe.', 'sources': []}, self.PERMIS)
        self.assertNotIn('pc-inconnu', ok['texte'])

    def test_clauses_du_document_de_la_personne_restent(self):
        recit = "Article 3 - Le stagiaire travaille cinquante heures par semaine."
        texte = direct.retirer_articles_inconnus("L'article 3 du document est abusif.\n- L'article 7 n'existe pas ici.", self.PERMIS, recit)
        self.assertIn('article 3', texte)
        self.assertNotIn('article 7', texte)
        self.assertNotIn('\n\n', texte)

    def test_chiffre_hors_articles_signale(self):
        permis = {'a1': {'reference': 'Article 1', 'texte': 'Le préavis est de 2 mois.'}}
        ok = direct.valider({'reponse': 'Le préavis dure 2 mois, avec une prime de 3 % du salaire.', 'sources': []}, permis, 'Question sans chiffre')
        self.assertEqual(ok['a_verifier'], ['3 %'])

    def test_puces_collees_remises_une_par_ligne(self):
        texte = "Voici les étapes :- Récupérez votre certificat.- Adressez-vous à l'inspection.- Saisissez le tribunal."
        sortie = direct.remettre_les_puces(texte)
        self.assertEqual(sortie.count('\n- '), 3)
        self.assertIn("Adressez-vous", sortie)
        self.assertEqual(direct.remettre_les_puces("Un seul tiret : - voilà."), "Un seul tiret : - voilà.")

    def test_article_connu_reste(self):
        texte = direct.retirer_articles_inconnus("Voir l'article 13.12 du Code du travail.", self.PERMIS)
        self.assertIn('13.12', texte)

    def test_reponse_vide_refusee(self):
        self.assertIsNone(direct.valider({'reponse': '  ', 'sources': []}, self.PERMIS))
        self.assertIsNone(direct.valider({'sources': []}, self.PERMIS))
