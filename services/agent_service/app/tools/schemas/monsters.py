from pydantic import BaseModel, Field


class ListMonstersInput(BaseModel):
    name: str | None = Field(
        default=None, description="Filter monsters by name (partial matches supported)"
    )
    combat_level_min: int | None = Field(
        default=None, description="Minimum combat level to filter monsters (inclusive)"
    )
    combat_level_max: int | None = Field(
        default=None, description="Maximum combat level to filter monsters (inclusive)"
    )
    attributes: list[str] | None = Field(
        default=None,
        description="Filter by monster attributes (e.g., 'undead', 'demon', 'dragon'). Should be passed as a list of strings.",
    )
    style: str | None = Field(
        default=None,
        description="Filter by combat style preference (e.g., 'melee', 'ranged', 'magic')",
    )


class GetMonsterInput(BaseModel):
    monster_id: int = Field(
        description="Unique identifier of the monster to retrieve detailed information for"
    )
