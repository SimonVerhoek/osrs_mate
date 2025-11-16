from pydantic import BaseModel


class ListEquipmentInput(BaseModel):
    name: str | None = None
    slot: str | None = None
    category: str | None = None


class GetEquipmentInput(BaseModel):
    item_id: int
