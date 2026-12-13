from typing import Dict, List, Literal, Optional

from ninja import Field, Schema


class Contexte(Schema):
    # Situation que la personne a confirmée (« Oui, c'est ma situation »).
    situation_id: Optional[str] = None
    reponses: Dict[str, str] = {}
    # La personne a répondu « Non, autre chose ».
    refus: bool = False


class Message(Schema):
    role: Literal['moi', 'ia']
    texte: str = Field('', max_length=4000)


class Requete(Schema):
    cerveau_version: str
    texte: str
    document: str = ''  # texte d'un document joint, déjà lu par /document
    pour: Literal['moi', 'proche'] = 'moi'
    contexte: Contexte = Contexte()
    historique: List[Message] = []  # messages précédents de la discussion (la question peut en être la suite)
    vocal: bool = False  # réponse lue à voix haute (Live) : courte, et sans appel préalable à l'IA pour reformuler


class DemandeDetails(Schema):
    # Identifiants renvoyes par /analyser ; aucun texte de la personne n'est envoye ici.
    cerveau_version: str
    articles: List[str] = []
    services: List[str] = []