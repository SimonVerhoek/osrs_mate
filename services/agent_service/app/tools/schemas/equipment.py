from pydantic import BaseModel, Field


class ListEquipmentInput(BaseModel):
    name: str | None = Field(
        default=None, description="Filter equipment by name (partial matches supported)"
    )
    slot: str | None = Field(
        default=None,
        description="Filter by equipment slot (e.g., 'weapon', 'helmet', 'body', 'legs', 'shield')",
    )
    category: str | None = Field(
        default=None,
        description="Filter by equipment category (e.g., 'melee', 'ranged', 'magic', 'ammo')",
    )


class GetEquipmentInput(BaseModel):
    item_id: int = Field(
        description="Unique item identifier to retrieve detailed equipment information and stats"
    )
