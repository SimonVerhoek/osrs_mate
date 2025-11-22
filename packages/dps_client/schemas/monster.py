from pydantic import BaseModel

from packages.dps_client.schemas.pagination import Pagination


class Monster(BaseModel):
    id: int
    name: str
    version: str | None = None
    image: str | None = None
    size: int
    speed: int
    maxHit: int | None = None
    style: str | None = None
    skills: dict
    offensive: dict
    defensive: dict
    attributes: list[str]
    weakness: dict | None = None
    immunities: dict
    inputs: dict


class MonsterListResponse(BaseModel):
    data: list[Monster]
    pagination: Pagination
