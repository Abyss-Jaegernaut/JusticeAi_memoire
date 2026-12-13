"""Description des textes du corpus (utilise par enregistrer_corpus.py)."""

ORIGINE_EQUIPE = "Fourni par Aicha Ouattara (juriste de l'equipe HEXAVENOM), groupe WhatsApp, 29/11/2026 ; source officielle d'origine a retrouver"
REUTILISATION = "Non verifiee : texte officiel, reproduction a confirmer aupres du Journal officiel"
REUTILISATION_TIERS = "Non verifiee : document d'un tiers, ne pas republier sans accord"

REPRODUCTION = 'reproduction (origine a confirmer)'
OFFICIEL, NON_NORMATIF, COMPILATION, VULGARISATION, TIERS = (
    'officiel', 'officiel non normatif', 'compilation', 'non officiel (vulgarisation)', 'organisation tierce')

# (morceau du chemin, id, titre, domaine, fiabilite, version, remarques)
TEXTES = [
    ('01_Lois\\324.06.13', 'ci-loi-2013-cybercriminalite', 'Loi du 19 juin 2013 relative a la lutte contre la cybercriminalite', 'numerique', OFFICIEL, '2013', 'Numero a preciser (absent du nom du fichier)'),
    ('01_Lois\\Loi-modifiant-la-loi-relative-a-la-lutte', 'ci-loi-modif-cybercriminalite', 'Loi modifiant la loi relative a la lutte contre la cybercriminalite', 'numerique', OFFICIEL, 'a preciser', 'Numero et date a preciser'),
    ('01_Lois\\La constitution', 'ci-constitution', "Constitution de la Cote d'Ivoire", 'constitutionnel', OFFICIEL, 'a preciser', 'Version (2016 ou revision recente) a verifier'),
    ('01_Lois\\LOI N 2013-450', 'ci-loi-2013-450-donnees', 'Loi n 2013-450 du 19 juin 2013 relative a la protection des donnees a caractere personnel', 'numerique', OFFICIEL, '2013', 'Numero a verifier avec le directeur de memoire'),
    ('01_Lois\\LOI N 2018-862', 'ci-loi-2018-862-etat-civil', "Loi n 2018-862 relative a l'etat civil", 'famille', OFFICIEL, '2018', 'Le nom du fichier dit « du 19 novembre 2016 » : annee incoherente avec le numero, a verifier'),
    ('01_Lois\\Loi N 2019-570', 'ci-loi-2019-570-mariage', 'Loi n 2019-570 relative au mariage', 'famille', OFFICIEL, '2019', ''),
    ('01_Lois\\Loi n° 2015-532', 'ci-loi-2015-532-travail', 'Loi n 2015-532 du 20 juillet 2015 portant Code du travail', 'travail', OFFICIEL, '2015', "Version d'origine ; voir aussi la version 2025 dans 02_Codes"),
    ('01_Lois\\LOI N° 2015-665', 'ci-loi-2015-665-enseignement', 'Loi n 2015-665 du 17 septembre 2015 portant modification de la loi n 95-696', 'education', OFFICIEL, '2015', ''),
    ('01_Lois\\LOI N° 2016-111', 'ci-loi-2016-111-traite', 'Loi n 2016-111 relative a la lutte contre la traite des personnes', 'penal', OFFICIEL, '2016', ''),
    ('01_Lois\\LOI-95-696', 'ci-loi-95-696-enseignement', "Loi 95-696 du 7 septembre 1995 relative a l'enseignement", 'education', OFFICIEL, '1995', ''),
    ('01_Lois\\loi_relative_aux_successions', 'ci-loi-successions', 'Loi relative aux successions', 'famille', OFFICIEL, 'a preciser', 'Numero et date a preciser'),
    ('01_Lois\\Ordonnance', 'ci-ord-2021-902-travail', 'Ordonnance n 2021-902 du 22 decembre 2021 modifiant la loi n 2015-532 portant Code du travail', 'travail', OFFICIEL, '2021', ''),
    ('01_Lois\\CHAPITRE 3', 'pvd-travail-enfants-femmes-2015', 'Travail des enfants et des femmes, protection de la maternite et education des enfants (2015)', 'travail', VULGARISATION, '2015', 'Page « Pour vos droits » : aide a la lecture, pas un texte de loi'),
    ('01_Lois\\LA LOI N° 2025-220', 'pvd-loi-2025-220-etat-civil', "Loi n 2025-220 modifiant la loi relative a l'etat civil", 'famille', VULGARISATION, '2025', 'Page « Pour vos droits » : retrouver le texte officiel'),
    ('01_Lois\\LA PROTECTION DES FEMMES ENCEINTES', 'pvd-femmes-enceintes-travail', 'La protection des femmes enceintes au travail', 'travail', VULGARISATION, 'a preciser', 'Page « Pour vos droits »'),
    ('01_Lois\\LES MESURES DE PROTECTION DES VICTIMES DE VIOLENCES DOMESTIQUES… – POUR VOS DROITS (2)', 'pvd-violences-domestiques-b', 'Les mesures de protection des victimes de violences domestiques (copie 2)', 'vbg', VULGARISATION, 'a preciser', 'Doublon de pvd-violences-domestiques ; page « Pour vos droits »'),
    ('01_Lois\\LES MESURES DE PROTECTION DES VICTIMES', 'pvd-violences-domestiques', 'Les mesures de protection des victimes de violences domestiques', 'vbg', VULGARISATION, 'a preciser', 'Page « Pour vos droits » ; le texte officiel (loi 2021-894) est a collecter'),
    ('01_Lois\\LOI DE 2024 PORTANT', 'pvd-loi-2024-cpp', 'Loi de 2024 portant modification du Code de procedure penale', 'procedure penale', VULGARISATION, '2024', 'Page « Pour vos droits » ; doublon dans 04_Circulaires_Procedures'),
    ('01_Lois\\LOI N° 2021-893', 'pvd-loi-2021-893-code-penal', 'Loi n 2021-893 du 21 decembre 2021 modifiant la loi n 2019-574 du 26 juin 2019 portant Code penal', 'penal', VULGARISATION, '2021', 'Page « Pour vos droits » ; retrouver le texte officiel'),
]
TEXTES += [
    ('02_Codes\\CODE DU TRAVAIL IVOIRIEN 2025', 'ci-code-travail-2025', 'Code du travail ivoirien (version 2025)', 'travail', OFFICIEL, '2025', 'Version a privilegier pour le droit du travail'),
    ('02_Codes\\CODE_CIVIL_I_2023', 'ci-code-civil-1-2023', 'Code civil, tome I (2023)', 'civil', OFFICIEL, '2023', ''),
    ('02_Codes\\CODE_CIVIL_II_2023', 'ci-code-civil-2-2023', 'Code civil, tome II (2023)', 'civil', OFFICIEL, '2023', ''),
    ('02_Codes\\Code_de_procedure_penale-2023', 'ci-cpp-2023', 'Code de procedure penale (edition 2023)', 'procedure penale', OFFICIEL, '2023', 'Version a privilegier (592 pages)'),
    ('02_Codes\\CPP_Loi_2018-975', 'ci-cpp-2018-975', 'Code de procedure penale, loi n 2018-975 (JO 2019)', 'procedure penale', OFFICIEL, '2019', "Ancienne edition, remplacee par ci-cpp-2023 pour l'usage"),
    ('02_Codes\\NOUVEAU_CODE_PENAL_2025', 'ci-code-penal-2025', 'Nouveau Code penal (2025)', 'penal', OFFICIEL, '2025', ''),
    ("02_Codes\\PLAN D'ACTION", 'ci-plan-action-vbg', "Plan d'action de lutte contre les VBG, l'exploitation, les abus sexuels et le harcelement sexuel", 'vbg', NON_NORMATIF, 'a preciser', 'Document de politique publique, pas un texte de loi'),
    ('02_Codes\\RECUEIL_DE_TEXTES', 'ci-recueil-textes-vbg', 'Recueil de textes de lois sur les VBG', 'vbg', COMPILATION, 'a preciser', 'Compilation : source et date a retrouver, ne pas citer comme texte officiel'),
    ('03_Decrets_Arretes\\ARRETE 254', 'ci-arrete-254-2024-scolarite', 'Arrete 254 du 12 aout 2024 : modalites de report de scolarite (public, prive, general)', 'education', OFFICIEL, '2024', ''),
    ('03_Decrets_Arretes\\DECRET N 2021-468', 'ci-decret-2021-468', 'Decret n 2021-468 du 8 septembre 2021', 'a preciser', OFFICIEL, '2021', 'Objet a preciser (absent du nom du fichier)'),
    ('03_Decrets_Arretes\\DECRET N° 2016-781', 'pvd-decret-2016-781-procedure-civile', "Decret n 2016-781 du 12 octobre 2016 (application du Code de procedure civile, commerciale et administrative)", 'procedure civile', VULGARISATION, '2016', 'Page « Pour vos droits »'),
    ('03_Decrets_Arretes\\JO_Decret_2017-846', 'ci-decret-2017-846-vih', "Decret n 2017-846 d'application de la loi n 2014-430 (VIH)", 'sante', OFFICIEL, '2017', 'La loi 2014-430 elle-meme est a collecter'),
    ('03_Decrets_Arretes\\LE_DECRET_N 2017-227', 'ci-decret-2017-227', 'Decret n 2017-227 du 13 avril 2017', 'a preciser', OFFICIEL, '2017', 'Objet a preciser'),
    ('03_Decrets_Arretes\\LISTE-DES-TRAVAUX', 'ci-liste-travaux-dangereux-enfants', 'Liste des travaux dangereux interdits aux enfants', 'travail', OFFICIEL, 'a preciser', 'Texte de reference (arrete) a preciser'),
    ('04_Circulaires_Procedures\\Code de proc', 'ci-code-procedure-civile', 'Code de procedure civile', 'procedure civile', OFFICIEL, 'a preciser', 'Edition a preciser'),
    ('04_Circulaires_Procedures\\LOI DE 2024', 'pvd-loi-2024-cpp-b', 'Loi de 2024 portant modification du Code de procedure penale (copie)', 'procedure penale', VULGARISATION, '2024', 'Doublon de pvd-loi-2024-cpp'),
    ('05_Conventions_internationales\\12-CHARTE-AFRICAINE', 'int-charte-africaine-enfant', "Charte africaine des droits et du bien-etre de l'enfant", 'international', OFFICIEL, 'a preciser', ''),
    ('05_Conventions_internationales\\37077-treaty-0027', 'int-protocole-maputo', "Protocole a la Charte africaine des droits de l'homme et des peuples relatif aux droits des femmes en Afrique (Maputo)", 'international', OFFICIEL, '2003', ''),
    ("05_Conventions_internationales\\CONVENTION SUR L'ELIMINATION", 'int-cedef', "Convention sur l'elimination de toutes formes de discrimination a l'egard des femmes (CEDEF)", 'international', OFFICIEL, 'a preciser', ''),
    ('05_Conventions_internationales\\convention-des-droits', 'int-cide', "Convention des droits de l'enfant", 'international', OFFICIEL, 'a preciser', ''),
    ('05_Conventions_internationales\\DEVAW', 'int-devaw-1993', "Declaration sur l'elimination de la violence a l'egard des femmes (1993)", 'international', OFFICIEL, '1993', 'Declaration : valeur non contraignante'),
    ('05_Conventions_internationales\\Règlement', 'int-reglement-uemoa', 'Reglement interieur UEMOA', 'institutionnel', OFFICIEL, 'a preciser', 'Utilite pour le projet a confirmer'),
    ('06_A_verifier\\BICE', 'tiers-bice-justice-enfants', "BICE : etude complementaire, recueil sur la justice des enfants en Cote d'Ivoire", 'enfance', TIERS, 'a preciser', 'A verifier avant usage'),
    ('06_A_verifier\\CDI-Exec', 'tiers-strategie-nationale-vbg', 'Strategie nationale contre les violences de genre (resume, Studocu)', 'vbg', VULGARISATION, 'a preciser', 'Copie Studocu : retrouver la source officielle'),
    ('06_A_verifier\\FIDH', 'tiers-fidh-victimes-violences-sexuelles', "FIDH : protection des victimes de violences sexuelles en Cote d'Ivoire (2023)", 'vbg', TIERS, '2023', 'A verifier avant usage'),
    ('06_A_verifier\\Guide_etat_civil', 'ci-guide-etat-civil-mffe', "Guide de l'etat civil (MFFE)", 'famille', NON_NORMATIF, 'a preciser', 'Guide pratique, pas un texte de loi'),
    ('06_A_verifier\\Kit_media', 'ci-kit-media-vbg-2026', 'Kit media : engagement national contre les VBG (2026)', 'vbg', NON_NORMATIF, '2026', 'Document de communication'),
    ('06_A_verifier\\PAN_Resolution_1325', 'ci-pan-1325-2023-2027', "Plan d'action national, resolution 1325 (2023-2027, MFFE)", 'vbg', NON_NORMATIF, '2023-2027', 'Document de politique publique'),
    ('06_A_verifier\\PNLVBG', 'ci-pnlvbg', 'Programme national de lutte contre les VBG (MFFE)', 'vbg', NON_NORMATIF, 'a preciser', 'Document de politique publique'),
]

# Textes connus comme manquants (cites dans le LISEZ-MOI de MonJuriste_Juridique) : a collecter.
MANQUANTS = [
    ('ci-loi-2021-894-ordonnance-protection', 'Loi n 2021-894 (ordonnance de protection des victimes de violences domestiques)', 'vbg', 'Seule une page de vulgarisation est disponible'),
    ('ci-loi-98-757-mgf', 'Loi n 98-757 (mutilations genitales feminines)', 'vbg', 'Reprise aux articles 394 a 397 du Code penal 2019'),
    ('ci-loi-2024-358', 'Loi n 2024-358', 'a preciser', 'Objet a verifier'),
    ('ci-loi-2022-793-divorce', 'Loi n 2022-793 (divorce)', 'famille', ''),
    ('ci-loi-2014-430-vih', 'Loi n 2014-430 (VIH)', 'sante', "Son decret d'application 2017-846 est deja dans le corpus"),
    ('ci-loi-81-588-avocats', "Loi n 81-588 (profession d'avocat)", 'justice', ''),
    ('ci-loi-2018-863', 'Loi n 2018-863', 'a preciser', 'Objet a verifier'),
]

# Textes telecharges (url, origine, date) : 8e, 9e et 10e valeurs.
TEXTES += [
    ('07_Telecharges\\foncier-98-750', 'ci-loi-98-750-foncier-rural', 'Loi n 98-750 du 23 decembre 1998 relative au domaine foncier rural', 'foncier', OFFICIEL, '1998 (version d\'origine)',
     'Relais du texte officiel (6 pages) : verifier la completude et le nombre d\'articles contre le Journal officiel ; modifiee en 2004, 2013 et 2019',
     'https://www.ecoi.net/en/file/local/1060700/1504_1217417002_loi-n-98-750-du-23-decembre-1998-relative-au-domaine-foncier-rural.pdf', 'ecoi.net (relais), telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\foncier-2019-868', 'ci-loi-2019-868-foncier-rural', 'Loi n 2019-868 du 14 octobre 2019 modifiant la loi n 98-750 relative au domaine foncier rural', 'foncier', OFFICIEL, '2019',
     'Scan du Journal officiel avec reconnaissance de texte degradee (4 pages) : le texte extrait contient des erreurs, a relire contre le PDF avant indexation',
     'https://faolex.fao.org/docs/pdf/ivc195709.pdf', 'FAOLEX (FAO), copie du Journal officiel ivoirien, telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\ohada-auscgie-2014', 'ohada-auscgie-2014', "Acte uniforme revise relatif au droit des societes commerciales et du groupement d'interet economique (adopte le 30/01/2014 a Ouagadougou)", 'affaires', OFFICIEL, '2014',
     "Copie du texte publie sur ohada.com via FAOLEX (209 pages) : comparer avec le Journal officiel de l'OHADA",
     'https://faolex.fao.org/docs/pdf/oha195728.pdf', 'FAOLEX (FAO), copie de ohada.com, telechargement du 12/12/2026', '2026-12-12'),
]
MANQUANTS += [
    ('ci-loi-2004-412-foncier-rural', 'Loi n 2004-412 du 14 aout 2004 (modifie la loi 98-750)', 'foncier', 'Citee comme modificative par un decret du Journal officiel ; texte a trouver'),
    ('ci-loi-2013-655-foncier-rural', 'Loi n 2013-655 du 13 septembre 2013 (modifie la loi 98-750)', 'foncier', 'Idem'),
    ('ohada-audcg-2010', 'Acte uniforme revise portant sur le droit commercial general (15/12/2010)', 'affaires', "Publie au JO OHADA n 23 du 15/02/2011 ; WIPO Lex renvoie une page HTML a la place du PDF, autre source a chercher"),
    ('ohada-aus-suretes', 'Acte uniforme portant organisation des suretes', 'affaires', ''),
    ('ohada-auprsrve', 'Acte uniforme portant organisation des procedures simplifiees de recouvrement et des voies d\'execution (10/04/1998)', 'affaires', ''),
    ('ohada-auppc', 'Acte uniforme portant organisation des procedures collectives d\'apurement du passif', 'affaires', ''),
    ('ohada-aua-2017', 'Acte uniforme relatif au droit de l\'arbitrage (23/11/2017)', 'affaires', ''),
    ('ohada-audcif', 'Acte uniforme relatif au droit comptable et a l\'information financiere (26/01/2017)', 'affaires', ''),
    ('ohada-ausc-cooperatives', 'Acte uniforme relatif au droit des societes cooperatives (15/12/2010)', 'affaires', ''),
    ('ohada-autmr', 'Acte uniforme relatif aux contrats de transport de marchandises par route', 'affaires', ''),
    ('ohada-aum', 'Acte uniforme relatif a la mediation', 'affaires', ''),
]
# Textes deja presents sur le PC (inventaire_pc.py puis importer_pc.py) : 8e a 10e valeurs ajoutees ici.
from corpus_textes_pc import ORIGINE_PC, TEXTES_PC  # noqa: E402

TEXTES += [t + ('', ORIGINE_PC, '2026-12-12') for t in TEXTES_PC]
# Arbitrage et mediation 2017 : trouves sur le PC, plus a collecter.
MANQUANTS[:] = [m for m in MANQUANTS if m[0] not in ('ohada-aua-2017', 'ohada-aum')]

# Deuxieme vague de telechargements (12/12/2026, apres inventaire du PC).
TEXTES += [
    ('07_Telecharges\\ohada-audcg-2010', 'ohada-audcg-2010', 'Acte uniforme portant sur le droit commercial general (15/12/2010)', 'affaires', REPRODUCTION, '2010',
     'Copie Droit-Afrique hebergee par FAOLEX : comparer avec le JO OHADA n 23 du 15/02/2011',
     'https://faolex.fao.org/docs/pdf/oha195620.pdf', 'FAOLEX (FAO), copie Droit-Afrique, telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\ohada-aus-suretes', 'ohada-aus-suretes', 'Acte uniforme portant organisation des suretes (15/12/2010)', 'affaires', OFFICIEL, '2010',
     'Numero du Journal officiel de l\'OHADA n 22 du 15/02/2011 (site ohada.org)',
     'https://www.ohada.org/wp-content/uploads/2016/05/JO_OHADA_Journal_officiel_n_22.pdf', 'ohada.org (Journal officiel OHADA), telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\ohada-ausc-cooperatives', 'ohada-ausc-cooperatives', 'Acte uniforme relatif au droit des societes cooperatives (15/12/2010)', 'affaires', OFFICIEL, '2010',
     'Journal officiel de l\'OHADA (copie hebergee par FAOLEX) : verifier le numero du JO',
     'https://faolex.fao.org/docs/pdf/oha158178f.pdf', 'FAOLEX (FAO), telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\ohada-auppc', 'ohada-auppc', "Acte uniforme portant organisation des procedures collectives d'apurement du passif (revise le 10/09/2015)", 'affaires', REPRODUCTION, '2015',
     'Copie Droit-Afrique hebergee par le ministere de la Justice des Comores : comparer avec le JO OHADA special du 25/09/2015',
     'https://justice.gouv.km/wp-content/uploads/2025/03/ohada-acte-uniforme-2015-procedures-collectives.pdf', 'Ministere de la Justice des Comores (copie Droit-Afrique), telechargement du 12/12/2026', '2026-12-12'),
]
_dl = {t[1] for t in TEXTES if t[0].startswith('07_Telecharges')}
MANQUANTS[:] = [m for m in MANQUANTS if m[0] not in _dl and m[0] not in ('ohada-audcif', 'ohada-autmr')]

# Troisieme vague (12/12/2026) : OHADA comptable et transport, foncier rural.
TEXTES += [
    ('07_Telecharges\\ohada-audcif-2017', 'ohada-audcif-2017', "Acte uniforme relatif au droit comptable et a l'information financiere (26/01/2017)", 'affaires', REPRODUCTION, '2017',
     "Copie hebergee par Natural Justice (38 pages) : verifier la completude (annexe SYSCOHADA) contre le JO OHADA du 15/02/2017",
     'https://naturaljustice.org/wp-content/uploads/2022/04/Acte-uniforme-relatif-au-droit-comptable-et-a-linformation-financiere.pdf', 'Natural Justice (copie), telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\ohada-autmr-2003', 'ohada-autmr-2003', 'Acte uniforme relatif aux contrats de transport de marchandises par route (22/03/2003)', 'affaires', REPRODUCTION, '2003',
     'Copie Droit-Afrique hebergee par le SGG du Congo : comparer avec le JO OHADA n 13 du 31/07/2003',
     'https://www.sgg.cg/txts-droit-reg/OHADA-Acte-Uniforme-2003-Transport.pdf', 'SGG Congo (copie Droit-Afrique), telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\foncier-an-2019-868', 'ci-loi-2019-868-foncier-rural-an', "Loi modificative du domaine foncier rural (2019-868), copie du site de l'Assemblee nationale", 'foncier', OFFICIEL, '2019',
     'Texte propre (3 pages) a utiliser a la place du scan degrade ci-loi-2019-868-foncier-rural ; meme loi',
     'https://www.assnat.ci/IMG/pdf/loi_modificative_foncier_rural.pdf', 'assnat.ci (Assemblee nationale), telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\foncier-decret-2019-266', 'ci-decret-2019-266-foncier-coutumier', "Decret n 2019-266 du 27 mars 2019 fixant les modalites d'application au domaine foncier rural coutumier de la loi 98-750", 'foncier', OFFICIEL, '2019',
     'Extrait du Journal officiel (copie FAOLEX)',
     'https://faolex.fao.org/docs/pdf/Ivc188537.pdf', 'FAOLEX (FAO), copie du Journal officiel, telechargement du 12/12/2026', '2026-12-12'),
    ('07_Telecharges\\foncier-decret-99-595', 'ci-decret-99-595-consolidation-concessions', 'Decret n 99-595 du 13 octobre 1999 fixant la procedure de consolidation des droits des concessionnaires provisoires de terres du domaine foncier rural', 'foncier', OFFICIEL, '1999',
     'Copie FAOLEX',
     'https://faolex.fao.org/docs/pdf/ivc69131.pdf', 'FAOLEX (FAO), telechargement du 12/12/2026', '2026-12-12'),
]
_dl = {t[1] for t in TEXTES if t[0].startswith('07_Telecharges')}
MANQUANTS[:] = [m for m in MANQUANTS if m[0] not in _dl and m[0] not in ('ohada-audcif', 'ohada-autmr')]

# Recouvrement et voies d'execution : version revisee du 17/10/2023, Journal officiel special de l'OHADA.
TEXTES.append(
    ('07_Telecharges\\ohada-auprsrve-2023', 'ohada-auprsrve', "Acte uniforme revise portant organisation des procedures simplifiees de recouvrement et des voies d'execution (17/10/2023)", 'affaires', OFFICIEL, '2023',
     "Journal officiel special de l'OHADA du 15/11/2023 (version qui remplace celle de 1998 pour les procedures engagees apres son entree en vigueur)",
     'https://www.ohada.com/uploads/actualite/7010/J.O._special_AUVE_15.11.2023.pdf', 'ohada.com (OHADA), telechargement du 12/12/2026', '2026-12-12'))
MANQUANTS[:] = [m for m in MANQUANTS if m[0] != 'ohada-auprsrve']

# Lois manquantes recuperees le 13/12/2026 sur loidici.biz (relais non officiel qui republie le Journal officiel).
TEXTES += [
    ('07_Telecharges\\loidici-2022-793-divorce', 'ci-loi-2022-793-divorce', 'Loi n 2022-793 du 13 octobre 2022 relative au divorce et a la separation de corps', 'famille', REPRODUCTION, '2022',
     'Relais non officiel : comparer avec le Journal officiel. Abroge les lois 64-376, 83-801, 98-748 et 64-381 (63 articles, 10 pages du site assemblees ici)',
     'https://loidici.biz/?p=46276', 'loidici.biz (relais non officiel), telechargement du 13/12/2026', '2026-12-13'),
    ('07_Telecharges\\loidici-2021-894-protection', 'ci-loi-2021-894-ordonnance-protection', 'Loi n 2021-894 du 21 decembre 2021 relative aux mesures de protection des victimes de violences domestiques, de viol et de violences sexuelles autres que domestiques', 'penal', REPRODUCTION, '2021',
     'Relais non officiel : comparer avec le Journal officiel (15 articles)',
     'https://loidici.biz/?p=24590', 'loidici.biz (relais non officiel), telechargement du 13/12/2026', '2026-12-13'),
    ('07_Telecharges\\loidici-2013-655-droits-coutumiers', 'ci-loi-2013-655-foncier-rural', 'Loi n 2013-655 du 13 septembre 2013 relative au delai accorde pour la constatation des droits coutumiers (modifie l\'article 6 de la loi 98-750)', 'foncier', REPRODUCTION, '2013',
     'Relais non officiel : comparer avec le Journal officiel ; en partie reprise par la loi 2019-868',
     'https://loidici.biz/?p=12217', 'loidici.biz (relais non officiel), telechargement du 13/12/2026', '2026-12-13'),
    ('07_Telecharges\\loidici-2004-412-foncier-art26', 'ci-loi-2004-412-foncier-rural', 'Loi n 2004-412 du 14 aout 2004 portant amendement de l\'article 26 de la loi n 98-750 relative au domaine foncier rural', 'foncier', REPRODUCTION, '2004',
     'Relais non officiel : comparer avec le Journal officiel ; l\'article 26 a ensuite ete modifie par la loi 2019-868',
     'https://loidici.biz/?p=5297', 'loidici.biz (relais non officiel), telechargement du 13/12/2026', '2026-12-13'),
]
_dl = {t[1] for t in TEXTES if t[0].startswith('07_Telecharges')}
MANQUANTS[:] = [m for m in MANQUANTS if m[0] not in _dl and m[0] not in ('ohada-audcif', 'ohada-autmr')]

# Loi sur la profession d'avocat (13/12/2026), loidici.biz : 10 pages du site assemblees, 129 articles.
TEXTES.append(
    ('07_Telecharges\\loidici-81-588-avocats', 'ci-loi-81-588-avocats', "Loi n 81-588 du 27 juillet 1981 reglementant la profession d'avocat", 'justice', REPRODUCTION, '1981',
     "Relais non officiel : comparer avec le Journal officiel (JO n 52 du 10/12/1981 pour le rectificatif). Le texte du reglement UEMOA publie a la suite sur la derniere page n'est pas repris",
     'https://loidici.biz/?p=3303', 'loidici.biz (relais non officiel), telechargement du 13/12/2026', '2026-12-13'))
_dl = {t[1] for t in TEXTES if t[0].startswith('07_Telecharges')}
MANQUANTS[:] = [m for m in MANQUANTS if m[0] not in _dl and m[0] not in ('ohada-audcif', 'ohada-autmr')]
