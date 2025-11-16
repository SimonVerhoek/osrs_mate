from pydantic import BaseModel

from ai.services.schemas.pagination import Pagination


class Equipment(BaseModel):
    name: str
    id: int
    version: str | None = None
    slot: str | None = None
    image: str | None = None
    speed: int | None = None
    category: str | None = None
    isTwoHanded: bool | None = None


class EquipmentListResponse(BaseModel):
    data: list[Equipment]
    pagination: Pagination
