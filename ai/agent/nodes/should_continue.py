from typing import Literal

from ai.agent.nodes.error_handler import MAX_RETRIES
from ai.agent.state import AgentState, ToolStatus


def should_continue(state: AgentState) -> Literal["call_tool_node", "generate_response_node"]:
    """
    Decides if we should continue the loop or stop based upon whether the LLM needs a tool call.
    """

    messages = state["messages"]
    last_message = messages[-1]
    max_retries_reached = state["retries"] >= MAX_RETRIES

    from pprint import pprint

    print()
    print()
    pprint("should_continue")
    pprint(f"status: {state['status']}")
    pprint(f"retries: {state['retries']}")
    pprint(f"max retries reached: {max_retries_reached}")
    pprint(last_message)
    print()
    print()

    if max_retries_reached:
        return "generate_response_node"

    # if the LLM makes a tool call, then perform an action
    if last_message.tool_calls or state["status"] == ToolStatus.retry:
        return "call_tool_node"

    # otherwise, we stop (reply to the user)
    return "generate_response_node"
