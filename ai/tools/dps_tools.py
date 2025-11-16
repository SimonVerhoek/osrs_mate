import asyncio

from langchain_core.tools import tool

from ai.services.dps_backend import dps_api
from ai.services.schemas.dps_calculation import DPSCalculationRequest, DPSCalculationResponse
from ai.services.schemas.equipment import Equipment
from ai.services.schemas.monster import Monster
from ai.tools.schemas.equipment import GetEquipmentInput, ListEquipmentInput
from ai.tools.schemas.monsters import GetMonsterInput, ListMonstersInput


@tool("list_equipment", args_schema=ListEquipmentInput)
async def list_equipment(name: str | None = None, slot: str | None = None, category: str | None = None) -> list[Equipment]:
    """
    Returns a list of Equipment objects.

    Args:
        name (str | None): the name of the equipment
        slot (str | None): the slot of the equipment
        category (str | None): the category of the equipment
    """
    return await dps_api.list_equipment(name=name, slot=slot, category=category)


@tool("get_equipment", args_schema=GetEquipmentInput)
async def get_equipment(equipment_id: int) -> Equipment:
    """
    Returns a Equipment object.

    Args:
        equipment_id (int): the Equipment ID
    """
    return await dps_api.get_equipment(equipment_id)


@tool("list_monsters", args_schema=ListMonstersInput)
async def list_monsters(
    name: str | None = None,
    combat_level_min: int | None = None,
    combat_level_max: int | None = None,
    attributes: list[str] | None = None,
    style: str | None = None
) -> list[Monster]:
    """
    Returns a list of Monster objects.

    Args:
        name (str | None): the name of the monster
        combat_level_max (int | None): the maximum combat level
        combat_level_max (int | None): the maximum combat level
        attributes (list[str] | None): the attributes of the monster
        style (str | None): the style of the monster
    """
    return await dps_api.list_monsters(name=name, combat_level_max=combat_level_max, combat_level_min=combat_level_min, attributes=attributes, style=style)


@tool("get_monster", args_schema=GetMonsterInput)
async def get_monster(monster_id: int) -> Monster:
    """
    Returns a Monster object.

    Args:
        monster_id (int): the monster ID
    """
    return await dps_api.get_monster(monster_id)


@tool("calculate_dps", args_schema=DPSCalculationRequest)
async def calculate_dps(req: DPSCalculationRequest) -> DPSCalculationResponse:
    """
    Returns the DPS calculation for a given combination of player skill levels, equipment and monster.

    Args:
        req (DPSCalculationRequest): the DPS calculation request
    """
    return await dps_api.calculate_dps(req)


async def main() -> None:
    # result = await list_monsters.arun({"name": "goblin", "combat_level_min": 1, "combat_level_max": 2})
    result = await list_equipment.arun({})
    from pprint import pprint
    print()
    print()
    pprint(result)
    print()
    print()


if __name__ == '__main__':
    asyncio.run(main())
