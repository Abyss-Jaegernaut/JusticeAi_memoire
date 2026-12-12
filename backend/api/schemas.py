from typing import Dict, Literal, Optional

from ninja import Schema


class Contexte(Schema):
    # Situation que la personne a confirmée (« Oui, c'est ma situation »).
    situation_id: Optional[str] = None
    reponses: Dict[str, str] = {}
    # La personne a répondu « Non, autre chose ».
    refus: bool = False


class Requete(Schema):
    cerveau_version: str
    texte: str  # déjà masqué par l'application
    pour: Literal['moi', 'proche'] = 'moi'
    contexte: Contexte = Contexte()
