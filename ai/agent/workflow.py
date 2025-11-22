import logging

from langgraph.constants import END
from langgraph.graph import StateGraph
from langgraph.graph.state import CompiledStateGraph

from ai.agent.nodes.call_llm import call_llm_node
from ai.agent.nodes.call_tool import call_tool_node
from ai.agent.nodes.error_handler import error_handler_node
from ai.agent.nodes.generate_response import generate_response_node
from ai.agent.nodes.should_continue import should_continue
from ai.agent.state import AgentState, ToolStatus


logger = logging.getLogger(__name__)


async def create_workflow() -> CompiledStateGraph[StateGraph]:
    workflow = StateGraph(AgentState)

    workflow.add_node(node="call_llm_node", action=call_llm_node)
    workflow.add_node(node="call_tool_node", action=call_tool_node)
    workflow.add_node(node="generate_response_node", action=generate_response_node)
    workflow.add_node(node="error_handler_node", action=error_handler_node)

    workflow.set_entry_point("call_llm_node")

    workflow.add_conditional_edges(
        source="call_tool_node",
        path=lambda state: state["status"],
        path_map={
            ToolStatus.success.name: "generate_response_node",
            ToolStatus.failure.name: "error_handler_node",
        },
    )
    workflow.add_conditional_edges(
        source="call_llm_node",
        path=should_continue,
        path_map=["call_tool_node", "generate_response_node"],
    )

    # After handling error, return to call_llm_node to let it decide what to do next
    # workflow.add_edge(start_key="error_handler_node", end_key="call_llm_node")
    workflow.add_conditional_edges(
        source="error_handler_node",
        path=lambda state: state["status"],
        path_map={
            ToolStatus.retry.name: "call_llm_node",
            ToolStatus.max_retries_reached.name: "generate_response_node",
        },
    )
    # After generating response, end
    workflow.add_edge(start_key="generate_response_node", end_key=END)

    return workflow.compile()
