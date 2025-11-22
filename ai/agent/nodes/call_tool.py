from langchain_core.messages import AIMessage, ToolMessage

from ai.agent.state import AgentState, ToolStatus
from ai.tools import tools_by_name


async def call_tool_node(state: AgentState) -> AgentState | None:
    """
    Performs the tool call.
    """
    result = []

    last_message = state["messages"][-1]

    from pprint import pprint

    print()
    print()
    pprint("call_tool_node")
    pprint(state["status"])
    pprint(last_message.tool_calls)
    print()
    print()

    if not last_message.tool_calls:
        raise ValueError("Call_tool_node called without providing any tool calls!")

    for tool_call in last_message.tool_calls:
        tool = tools_by_name[tool_call["name"]]
        try:
            observation = await tool.ainvoke(tool_call["args"])

            result.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))

            state["messages"] = state["messages"] + result
            state["tool_output"] = observation
            state["status"] = ToolStatus.success
            return state

        except Exception as e:
            error_msg = f"Tool failed: {type(e).__name__} - {e}"
            print(f"  Tool call FAILED: {error_msg}. Routing to error handler.")
            # logger.exception(e)

            state["tool_output"] = ""
            state["error_message"] = error_msg
            state["messages"] += [AIMessage(content=f"Error during tool use: {error_msg}")]
            state["retries"] += 1
            state["status"] = ToolStatus.failure

            return state
