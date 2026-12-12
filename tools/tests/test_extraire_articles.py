"""Tests de l'extraction des articles (sans PDF) :
    python -I tools/tests/test_extraire_articles.py
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import extraire_articles as ex  # noqa: E402


def lignes(*textes):
    return [(1, t) for t in textes]


def refs(articles):
    return ['.'.join(map(str, a['n'])) + (' ' + a['suffixe'] if a['suffixe'] else '') for a in articles]


class DecoupageTests(unittest.TestCase):
    def test_articles_simples(self):
        a = ex.decouper(lignes('Article 1', 'Le contrat est ecrit.', 'Article 2.-', 'Il est signe.'))
        self.assertEqual(refs(a), ['1', '2'])
        self.assertEqual(a[0]['lignes'], ['Le contrat est ecrit.'])

    def test_forme_abregee_collee(self):
        a = ex.decouper(lignes('Art.1.- Sous reserve de dispositions plus favorables', 'la duree est fixee.', 'Art.2.- Fin.'))
        self.assertEqual(refs(a), ['1', '2'])
        self.assertTrue(a[0]['lignes'][0].startswith('Sous reserve'))

    def test_article_premier(self):
        a = ex.decouper(lignes('Article premier', 'Objet.', 'Article 2', 'Champ.'))
        self.assertEqual(refs(a), ['1', '2'])

    def test_numerotation_par_points_du_code_du_travail(self):
        a = ex.decouper(lignes('Article 11.1', 'a', 'Article 11.2', 'b', 'Article 12.1', 'c'))
        self.assertEqual(refs(a), ['11.1', '11.2', '12.1'])

    def test_suffixes(self):
        a = ex.decouper(lignes('Article 5', 'a', 'Article 5 bis', 'b', 'Article 6', 'c'))
        self.assertEqual(refs(a), ['5', '5 bis', '6'])

    def test_une_citation_en_debut_de_ligne_n_ouvre_pas_d_article(self):
        a = ex.decouper(lignes('Article 3', 'Les delais sont ceux', "de l'article", 'Article 12 du present code', 'Article 4', 'x'))
        self.assertEqual(refs(a), ['3', '4'])
        self.assertIn('Article 12 du present code', a[0]['lignes'])

    def test_un_saut_trop_grand_n_ouvre_pas_d_article(self):
        a = ex.decouper(lignes('Article 3', 'a', 'Article 900 Les parties', 'b'))
        self.assertEqual(refs(a), ['3'])

    def test_numerotation_qui_repart_ouvre_un_bloc(self):
        l = []
        for n in range(1, 13):
            l += ['Article %d' % n, 'texte']
        l += ['Article 1', 'autre texte', 'Article 2', 'suite']
        a = ex.decouper(lignes(*l))
        self.assertEqual([x['bloc'] for x in a[:12]], [0] * 12)
        self.assertEqual([x['bloc'] for x in a[12:]], [1, 1])


class NettoyageTests(unittest.TestCase):
    def test_assemblage_recolle_les_mots_coupes(self):
        self.assertEqual(ex.assembler(['La duree de pre-', 'avis est fixee.']), 'La duree de preavis est fixee.')

    def test_les_listes_gardent_leurs_retours_a_la_ligne(self):
        t = ex.assembler(['Sont exclus :', '1) les stagiaires', '2) les apprentis'])
        self.assertEqual(t.split('\n'), ['Sont exclus :', '1) les stagiaires', '2) les apprentis'])

    def test_bruit_de_page(self):
        for ligne in ('12', '- 12 -', 'Page 3 sur 10', 'JOURNAL OFFICIEL DE LA REPUBLIQUE', 'Edite par X goodcom@yahoo.fr', 'PAGE VIERGE'):
            self.assertTrue(ex.BRUIT.match(ligne), ligne)
        self.assertFalse(ex.BRUIT.match('Le travailleur a droit a 12 jours.'))


class LectureOcrTests(unittest.TestCase):
    def test_pages_separees_par_saut_de_page(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / 'x.txt'
            f.write_text('Article 1\nUn.\fArticle 2\nDeux.', encoding='utf-8', newline='\n')
            pages = ex.lire_ocr(f)
        self.assertEqual(pages, [['Article 1', 'Un.'], ['Article 2', 'Deux.']])

    def test_texte_ocr_decoupe_en_articles_avec_leur_page(self):
        pages = [['Article 1', 'Le preneur paie.'], ['Article 2', 'Le bail est ecrit.']]
        pages_lues, lignes_propres = ex.lignes_propres(pages)
        a = ex.decouper(lignes_propres)
        self.assertEqual(refs(a), ['1', '2'])
        self.assertEqual([x['page'] for x in a], [1, 2])

if __name__ == '__main__':
    unittest.main()