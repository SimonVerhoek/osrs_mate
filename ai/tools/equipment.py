from langchain_core.tools import tool

from ai.agent import dps_api
from ai.tools.schemas.equipment import GetEquipmentInput, ListEquipmentInput
from ai.tools.utils import ToolListResultDict, add_metadata
from packages.dps_client.schemas.equipment import Equipment


@tool("list_equipment", args_schema=ListEquipmentInput)
async def list_equipment(
    name: str | None = None, slot: str | None = None, category: str | None = None
) -> ToolListResultDict:
    """
    Returns a list of Equipment objects.

    IMPORTANT: Only use the category parameter when the user explicitly mentions "category" or "categories" in their question.
    For general equipment searches, use the name parameter and leave category empty for better results.

    Args:
        name (str | None): the name of the equipment (preferred for general searches)
        slot (str | None): the slot of the equipment
        category (str | None): the category of the equipment. Only use when user explicitly asks for category filtering.

    Returns:
        ToolListResultDict with Equipment objects.
    """
    if category:
        valid_categories = await dps_api.list_equipment_categories()

        if category not in valid_categories:
            error_msg = f"""
            Invalid equipment category: {category}. Must be one of {', '.join(valid_categories)}.

            SOLUTION: Use list_equipment_categories() tool first to discover valid values, then retry.
            If you are simply searching for equipment, consider using the "name" field instead.
            """
            raise ValueError(error_msg)

    equipment = await dps_api.list_equipment(name=name, slot=slot, category=category)
    results_with_metadata = await add_metadata(result=equipment)
    return results_with_metadata.model_dump()


@tool("list_equipment_categories")
async def list_equipment_categories() -> list[str]:
    """
    Returns a list of valid equipment categories that can be used in the list_equipment tool.

    Use this tool first before calling list_equipment with the category parameter
    to discover what category values are available.

    Returns:
        List of valid equipment category strings
    """
    return await dps_api.list_equipment_categories()


@tool("get_equipment", args_schema=GetEquipmentInput)
async def get_equipment(equipment_id: int) -> Equipment:
    """
    Returns a Equipment object.

    Args:
        equipment_id (int): the Equipment ID

    Returns:
        Equipment object
    """
    return await dps_api.get_equipment(equipment_id)
