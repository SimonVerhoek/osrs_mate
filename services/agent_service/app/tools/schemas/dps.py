from pydantic import BaseModel, Field


class CalculateDPSInput(BaseModel):
    player: dict = Field(
        description="Player configuration including stats, equipment, and combat settings for DPS calculation"
    )
    monster: dict = Field(
        description="Monster configuration including defensive stats, combat attributes, and special properties"
    )
    options: dict | None = Field(
        default=None,
        description="Optional calculation settings such as spell selection, special attacks, and combat scenarios",
    )
