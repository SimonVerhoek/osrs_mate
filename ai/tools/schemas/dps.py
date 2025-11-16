from pydantic import BaseModel


class CalculateDPSInput(BaseModel):
    player: dict
    monster: dict
    options: dict | None = None
