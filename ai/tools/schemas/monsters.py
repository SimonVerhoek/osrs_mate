from pydantic import BaseModel


class ListMonstersInput(BaseModel):
    name: str | None = None
    combat_level_min: int | None = None
    combat_level_max: int | None = None
    attributes: list[str] | None = None
    style: str | None = None


class GetMonsterInput(BaseModel):
    monster_id: int
