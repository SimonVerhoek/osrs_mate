from pydantic import BaseModel


class DPSCalculationRequest(BaseModel):
    player: dict
    monster: dict
    options: dict | None = None


class DPSCalculationResponse(BaseModel):
    dps: float
    hits: list[dict]
