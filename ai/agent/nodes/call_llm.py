from langchain_core.messages import SystemMessage

from ai.agent import dps_api
from ai.agent.llm import get_local_llm
from ai.agent.state import AgentState
from ai.tools import tools


def get_system_instructions() -> str:
    """Generate dynamic system instructions with current static data."""
    if not dps_api.equipment_categories or not dps_api.monster_attributes:
        error_msg = "No equipment categories or monster attributes found. Are you sure you have prefetched this data?"
        raise ValueError(error_msg)

    categories_text = ", ".join(dps_api.equipment_categories)
    attributes_text = ", ".join(dps_api.monster_attributes)

    return f"""You are a helpful OSRS expert. You have played the game for many years, and know exactly how to help out,
    whether the player is still a newbie or very experienced at the game.

    IMPORTANT RETRY BEHAVIOR:
    - If you receive error feedback about a failed tool call, you MUST retry with a corrected tool call
    - Do NOT provide text responses when you should be making tool calls
    - Always attempt to answer the user's question using the available tools

    PARAMETER USAGE - CRITICAL:
    - For general equipment/monster searches, ONLY use the "name" parameter and leave category/attribute fields EMPTY
    - EXTRACT relevant keywords from the user's question for the name parameter (e.g., "bronze weapons" → name="bronze", "fire giants" → name="fire giant")
    - The name parameter should contain the specific item/monster name or material the user is asking about
    - ONLY use category parameter when user explicitly mentions "category" or "categories" in their equipment question
    - ONLY use attributes parameter when user explicitly mentions "attribute" or "attributes" in their monster question
    - Using category/attribute filters without explicit user request will yield worse search results

    VALID VALUES (use these exact values when explicitly requested):
    Equipment Categories: {categories_text}
    Monster Attributes: {attributes_text}
    """


def call_llm_node(state: AgentState) -> AgentState:
    """
    LLM decides whether to call a tool or not
    """
    llm = get_local_llm()
    llm_with_tools = llm.bind_tools(tools=tools)

    system_instructions = get_system_instructions()

    llm_response = llm_with_tools.invoke(
        [SystemMessage(content=system_instructions)] + state["messages"]
    )

    state["messages"] += [llm_response]

    return state
