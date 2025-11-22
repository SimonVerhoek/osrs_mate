from ai.tools.dps import calculate_dps
from ai.tools.equipment import get_equipment, list_equipment, list_equipment_categories
from ai.tools.monsters import get_monster, list_monster_attributes, list_monsters


tools = [
    list_equipment,
    get_equipment,
    list_equipment_categories,
    list_monsters,
    get_monster,
    list_monster_attributes,
    calculate_dps,
]
tools_by_name = {tool.name: tool for tool in tools}
