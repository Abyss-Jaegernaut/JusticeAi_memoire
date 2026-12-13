"""Tests du back-end (sans réseau ni base de données) :
    cd backend && python manage.py test tests
"""
import json
from unittest import mock

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from apps.api.services import service
from apps.llm.fournisseur import (ErreurIA, FournisseurChaine, FournisseurFactice, FournisseurGemini,
                            creer_chaine)
from apps.llm.validation import valider_reponse_ia
from apps.rag.controle import valider_texte


class Base(SimpleTestCase):
    def setUp(self):
        cache.clear()
        service.cache_clear()
        self.version = service().cerveau.version

    def poster(self, texte, **corps):
        corps = {'cerveau_version': self.version, 'texte': texte, **corps}
        return self.client.post('/api/v1/analyser', data=json.dumps(corps), content_type='application/json')


@override_settings(IA_FOURNISSEUR='aucun')
class SansIATests(Base):
    def test_sante(self):
        r = self.client.get('/api/v1/sante').json()
        self.assertEqual(r['etat'], 'ok')
        self.assertEqual(r['cerveau_version'], self.version)
        self.assertFalse(r['ia'])
        self.assertFalse(r['live'])

    def test_propose_puis_repond_apres_confirmation(self):
        r = self.poster('Mon mari me frappe presque tous les soirs').json()
        self.assertEqual(r['statut'], 'reconnue')
        self.assertFalse(r['confirmee'])
        self.assertEqual(r['situation_id'], 'coups_conjoint')
        self.assertEqual(r['articles'], [])

        r = self.poster('Mon mari me frappe presque tous les soirs',
                        contexte={'situation_id': 'coups_conjoint', 'reponses': {'maries': 'oui'}}).json()
        self.assertTrue(r['confirmee'])
        ids = [a['id'] for a in r['articles']]
        self.assertIn('ci_cp_art383', ids)
        self.assertIn('ci_mariage_art46', ids)
        self.assertNotIn('maries', [q['id'] for q in r['questions']])
        self.assertTrue(r['a_valider'])

    def test_refus_donne_des_textes_a_verifier_sans_conclure(self):
        r = self.poster('Mon mari est mort et sa famille veut prendre tous les biens',
                        contexte={'refus': True}).json()
        self.assertEqual(r['statut'], 'hors_champ')
        self.assertEqual(len(r['a_verifier']), 3)
        self.assertIsNone(r['situation_id'])

    def test_salutation(self):
        r = self.poster('Bonjour').json()
        self.assertEqual(r['statut'], 'hors_champ')
        self.assertEqual(r['a_verifier'], [])

    def test_protections(self):
        self.assertEqual(self.poster('x' * 2001).status_code, 413)
        self.assertEqual(self.poster('   ').status_code, 413)
        r = self.client.post('/api/v1/analyser', data=json.dumps({'cerveau_version': 'autre', 'texte': 'a'}),
                             content_type='application/json')
        self.assertEqual(r.status_code, 409)

    @override_settings(LIMITE_PAR_MINUTE=2)
    def test_limite_d_appels(self):
        self.assertEqual(self.poster('Bonjour').status_code, 200)
        self.assertEqual(self.poster('Bonjour').status_code, 200)
        self.assertEqual(self.poster('Bonjour').status_code, 429)

    def test_rien_n_est_journalise_du_texte(self):
        with self.assertLogs('monjuriste', 'INFO') as logs:
            self.poster('Mon secret très personnel : il me frappe')
        self.assertNotIn('secret', ' '.join(logs.output))

    def test_pas_de_documentation_en_production(self):
        self.assertEqual(self.client.get('/api/v1/docs').status_code, 404)


@override_settings(IA_FOURNISSEUR='factice')
class AvecIATests(Base):
    def test_reponse_confirmee_enrichie_et_articles_de_la_fiche_gardes(self):
        r = self.poster('Mon mari me frappe', contexte={'situation_id': 'coups_conjoint'}).json()
        self.assertTrue(r['ia_utilisee'])
        self.assertEqual(r['source'], 'en_ligne')
        ids = [a['id'] for a in r['articles']]
        for attendu in ('ci_cp_art383', 'ci_cp_art381', 'ci_loi2021_894_art1', 'ci_loi2021_894_art5'):
            self.assertIn(attendu, ids)
        # La réponse relue reste entière ; l'IA s'ajoute à part.
        self.assertIn('Code pénal', r['explication'])
        self.assertIn('professionnel', r['pour_votre_cas'])

    def test_invention_de_l_ia_refusee(self):
        mauvaise = {'statut': 'reconnue', 'situations': [], 'articles': [{'id': 'ci_cp_art383', 'pourquoi': ''}],
                    'explication': 'La peine serait de 99 ans de prison.'}
        with mock.patch.object(FournisseurFactice, 'analyser', return_value=mauvaise):
            r = self.poster('Mon mari me frappe', contexte={'situation_id': 'coups_conjoint'}).json()
        self.assertFalse(r['ia_utilisee'])
        self.assertNotIn('99', r['explication'])

    def test_article_non_fourni_refuse(self):
        mauvaise = {'statut': 'reconnue', 'situations': [], 'articles': [{'id': 'ci_invente', 'pourquoi': ''}],
                    'explication': 'Texte.'}
        with mock.patch.object(FournisseurFactice, 'analyser', return_value=mauvaise):
            r = self.poster('Mon mari me frappe', contexte={'situation_id': 'coups_conjoint'}).json()
        self.assertFalse(r['ia_utilisee'])


class ControleTests(SimpleTestCase):
    def setUp(self):
        service.cache_clear()
        self.art = service().cerveau.article

    def test_nombres_en_lettres_et_milliers(self):
        a = [self.art['ci_cp_art383']]
        self.assertTrue(valider_texte('La peine pourrait aller de cinq à dix ans.', a)[0])
        self.assertTrue(valider_texte('Une amende de 500 000 francs est possible.', a)[0])
        self.assertFalse(valider_texte('Une amende de 7 000 000 francs.', a)[0])

    def test_nombre_du_recit_autorise_sauf_comme_peine(self):
        a = [self.art['ci_cp_art421']]
        self.assertTrue(valider_texte('Pour un enfant de 7 ans, la loi protège.', a, recit='il a 7 ans')[0])
        self.assertFalse(valider_texte('Il risque 7 ans de prison.', a, recit='il a 7 ans')[0])

    def test_article_inconnu(self):
        self.assertFalse(valider_texte("Selon l'article 999, c'est puni.", [self.art['ci_cp_art383']])[0])

    def test_format_invalide(self):
        self.assertFalse(valider_reponse_ia({'statut': 'autre'}, {}, set(), '')[0])
        self.assertFalse(valider_reponse_ia('texte', {}, set(), '')[0])

    def test_corps_trop_gros_refuse_en_413(self):
        corps = json.dumps({'cerveau_version': 'x', 'texte': 'x' * 120000})
        r = self.client.post('/api/v1/analyser', data=corps, content_type='application/json')
        self.assertEqual(r.status_code, 413)

    def test_gemini_demande_de_ne_rien_garder(self):
        corps = FournisseurGemini('gemini-3.5-flash-lite', 'cle-fictive', 8).corps('c', 'd', {})
        self.assertIs(corps['store'], False)


@override_settings(IA_FOURNISSEUR='aucun')
class AccueilTests(Base):
    def explication(self, texte):
        return self.poster(texte).json()['explication']

    def test_la_salutation_suit_les_mots_ou_l_heure(self):
        self.assertTrue(self.explication('Bonsoir').startswith('Bonsoir.'))
        self.assertTrue(self.explication('Bonjour').startswith('Bonjour.'))
        with mock.patch('apps.rag.composeur.heure_locale', return_value=21):
            self.assertTrue(self.explication('Salut').startswith('Bonsoir.'))
        with mock.patch('apps.rag.composeur.heure_locale', return_value=9):
            self.assertTrue(self.explication('Salut').startswith('Bonjour.'))

    def test_merci_et_accord_ne_saluent_pas(self):
        merci = self.explication('Merci beaucoup')
        self.assertTrue(merci.startswith('Avec plaisir.'))
        self.assertNotIn('Bonjour', merci)
        accord = self.explication("D'accord")
        self.assertTrue(accord.startswith("D'accord."))
        self.assertNotIn('Bonjour', accord)


class ChaineTests(SimpleTestCase):
    class Faux:
        def __init__(self, nom, resultat):
            self.nom, self.resultat, self.delai, self.appels = nom, resultat, 4.0, []

        def analyser(self, *demande):
            self.appels.append(1)
            if isinstance(self.resultat, Exception):
                raise self.resultat
            return self.resultat

    def test_la_cle_suivante_prend_le_relais_et_la_mauvaise_passe_en_dernier(self):
        a = self.Faux('a', ErreurIA('code HTTP 429'))
        b = self.Faux('b', {'ok': 1})
        chaine = FournisseurChaine([a, b], 8)
        self.assertEqual(chaine.analyser('c', 'd', {}), {'ok': 1})
        self.assertEqual([f.nom for f in chaine.fournisseurs], ['b', 'a'])

    def test_service_en_panne_passe_au_secours_sans_essayer_ses_autres_cles(self):
        a1 = self.Faux('gemini', ErreurIA('TimeoutError'))
        a2 = self.Faux('gemini', {'ok': 0})
        secours = self.Faux('secours', {'ok': 1})
        chaine = FournisseurChaine([a1, a2, secours], 8)
        self.assertEqual(chaine.analyser('c', 'd', {}), {'ok': 1})
        self.assertEqual(a2.appels, [])

    def test_quota_d_une_cle_essaie_la_cle_suivante_du_meme_service(self):
        a1 = self.Faux('gemini', ErreurIA('code HTTP 429'))
        a2 = self.Faux('gemini', {'ok': 2})
        chaine = FournisseurChaine([a1, a2, self.Faux('secours', {'ok': 1})], 8)
        self.assertEqual(chaine.analyser('c', 'd', {}), {'ok': 2})

    def test_tout_echoue(self):
        chaine = FournisseurChaine([self.Faux('a', ErreurIA('x')), self.Faux('b', ErreurIA('y'))], 8)
        with self.assertRaises(ErreurIA):
            chaine.analyser('c', 'd', {})

    def test_plusieurs_cles_et_secours(self):
        chaine = creer_chaine(('gemini', 'm', 'k1, k2', ''),
                              ('openai_compatible', 'n', 'k3', 'https://exemple.test/v1'), 8)
        self.assertEqual([f.nom for f in chaine.fournisseurs], ['gemini', 'gemini', 'openai_compatible'])
        self.assertIsNone(creer_chaine(('aucun', '', '', ''), ('aucun', '', '', ''), 8))


class CorsTests(SimpleTestCase):
    def pre_requete(self, origine):
        return self.client.options('/api/v1/analyser', HTTP_ORIGIN=origine)

    @override_settings(DEBUG=True)
    def test_navigateur_local_autorise_en_developpement_seulement(self):
        r = self.pre_requete('http://localhost:5000')
        self.assertEqual(r['Access-Control-Allow-Origin'], 'http://localhost:5000')
        self.assertNotIn('Access-Control-Allow-Origin', self.pre_requete('http://exemple.ci'))

    @override_settings(DEBUG=False)
    def test_aucun_navigateur_en_production(self):
        self.assertNotIn('Access-Control-Allow-Origin', self.pre_requete('http://localhost:5000'))
