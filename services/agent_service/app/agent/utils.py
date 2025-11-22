import logging

from langgraph.graph.state import CompiledStateGraph, StateGraph


logger = logging.getLogger(__name__)


async def display_graph(
    workflow: CompiledStateGraph[StateGraph], filename: str = "graph.png"
) -> None:
    """
    Generates a graph image from a given CompiledStateGraph.

    Args:
        workflow (CompiledStateGraph): a compiled Langgraph graph
        filename (str: filename to save the graph
    """
    logger.info(f"Generating graph image {filename}...")
    workflow.get_graph(xray=True).draw_mermaid_png(output_file_path=filename)
