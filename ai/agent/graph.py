import asyncio
from typing import Literal, TypedDict

from langchain_classic.evaluation.scoring.prompt import SYSTEM_MESSAGE
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage
from langgraph.constants import END, START
from langgraph.graph import MessagesState, StateGraph

from ai.agent.llm import get_llm, tools_by_name


# class AgentState(TypedDict):
#     messages: list[HumanMessage | AIMessage]
#
#
# def llm_node(state: AgentState):
#     llm = get_llm()
#     response = llm.invoke(state["messages"])
#     return {"messages": state["messages"] + [response]}
#
#
# def create_graph():
#     graph = StateGraph(AgentState)
#
#     graph.add_node("llm", llm_node)
#     graph.set_entry_point("llm")
#     graph.add_edge("llm", end_key=END)
#
#     return graph.compile()


SYSTEM_INSTRUCTIONS = """
You are a helpful OSRS expert. You have played the game for many years, and know exactly how to help out,
whether the player is still a newbie or very experienced at the game.
"""


def llm_call(state: MessagesState):
    """
    LLM decides whether to call a tool or not
    """
    llm = get_llm()

    return {
        "messages": [llm.invoke([SystemMessage(content=SYSTEM_INSTRUCTIONS)] + state["messages"])]
    }


async def tool_node(state: dict) -> dict:
    """
    Performs the tool call.
    """

    result = []
    for tool_call in state["messages"][-1].tool_calls:
        tool = tools_by_name[tool_call["name"]]
        observation = await tool.ainvoke(tool_call["args"])
        result.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))
    return {"messages": result}


def should_continue(state: MessagesState) -> Literal["tool_node", END]:
    """
    Decides if we should continue the loop or stop based upon whether the LLM needs a tool call.
    """

    messages = state["messages"]
    last_message = messages[-1]

    # if the LLM makes a tool call, then perform an action
    if last_message.tool_calls:
        return "tool_node"

    # otherwise, we stop (reply to the user)
    return END


async def create_graph():
    graph = StateGraph(MessagesState)

    graph.add_node(node="llm_call", action=llm_call)
    graph.add_node(node="tool_node", action=tool_node)

    graph.add_edge(start_key=START, end_key="llm_call")
    graph.add_conditional_edges(source="llm_call", path=should_continue, path_map=["tool_node", END])
    graph.add_edge(start_key="tool_node", end_key="llm_call")

    return graph.compile()


# def display_graph():
#     graph = create_graph()
#     display(Image(agent.get_graph(xray=True).draw_mermaid_png()))


# async def main():
#     agent = await create_graph()
#
#     question = "How many types of goblins exist in OSRS?"
#
#     messages = [HumanMessage(content=question)]
#     messages = await agent.ainvoke({"messages": messages})
#
#     for message in messages["messages"]:
#         message.pretty_print()
#
#
# if __name__ == "__main__":
#     asyncio.run(main())
