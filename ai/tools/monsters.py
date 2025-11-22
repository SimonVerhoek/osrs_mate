from typing import Any

from langchain_core.tools import tool

from ai.agent import dps_api
from ai.tools.schemas.monsters import GetMonsterInput, ListMonstersInput
from ai.tools.utils import ToolListResultDict, add_metadata
from packages.dps_client.schemas.monster import Monster


@tool("list_monsters", args_schema=ListMonstersInput)
async def list_monsters(
    name: str | None = None,
    combat_level_min: int | None = None,
    combat_level_max: int | None = None,
    attributes: list[str] | None = None,
    style: str | None = None,
) -> ToolListResultDict:
    """
    Returns a list of Monster objects.

    IMPORTANT: Only use the attributes parameter when the user explicitly mentions "attribute" or "attributes" in their question.
    For general monster searches, use the name parameter and leave attributes empty for better results.

    Args:
        name (str | None): the name of the monster (preferred for general searches)
        combat_level_min (int | None): the minimum combat level
        combat_level_max (int | None): the maximum combat level
        attributes (list[str] | None): the attributes of the monster. Only use when user explicitly asks for attribute filtering.
        style (str | None): the style of the monster

    Returns:
        ToolListResultDict with Monster objects.
    """
    if attributes:
        valid_attributes = await dps_api.list_monster_attributes()

        for attribute in attributes:
            if attribute not in valid_attributes:
                error_msg = f"""
                Invalid monster attribute: {attribute}. Must be one of: {', '.join(valid_attributes)}.

                SOLUTION: Use list_monster_attributes() tool first to discover valid values, then retry.
                If you are simply searching for monsters, consider using the "name" field instead.
                """
                raise ValueError(error_msg)

    monsters = await dps_api.list_monsters(
        name=name,
        combat_level_max=combat_level_max,
        combat_level_min=combat_level_min,
        attributes=attributes,
        style=style,
    )
    results_with_metadata = await add_metadata(result=monsters)
    return results_with_metadata.model_dump()


@tool("list_monster_attributes")
async def list_monster_attributes() -> list[str]:
    """
    Returns a list of valid monster attributes that can be used in the list_monsters tool.

    Use this tool first before calling list_monsters with the attributes parameter
    to discover what attribute values are available.

    Returns:
        List of valid monster attribute strings
    """
    return await dps_api.list_monster_attributes()


@tool("get_monster", args_schema=GetMonsterInput)
async def get_monster(monster_id: int) -> Monster:
    """
    Returns a Monster object.

    Args:
        monster_id (int): the monster ID

    Returns:
        Monster object
    """
    return await dps_api.get_monster(monster_id)
