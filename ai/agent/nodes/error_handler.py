from langchain_core.messages import SystemMessage

from ai.agent.state import AgentState, ToolStatus


MAX_RETRIES = 2


def error_handler_node(state: AgentState) -> AgentState:
    """
    Handles errors by generating a user-friendly fallback message.
    Could also trigger alternative strategies (e.g., try another tool, human handoff).
    """
    error_message = state["error_message"]
    retries = state["retries"]

    # Get the original user question
    user_question = state["messages"][0].content  # First message is always the user question

    # Get the failed tool call details
    failed_tool_calls = []
    for msg in reversed(state["messages"]):
        if hasattr(msg, "tool_calls") and msg.tool_calls:
            failed_tool_calls = msg.tool_calls
            break

    print("\n--- Node: error_handler_node (Fallback Path) ---")
    print(f"retries: {retries}")

    if retries < MAX_RETRIES:
        state["status"] = ToolStatus.retry

        # Preserve context for errors to allow learning
        context = f"""
        Your previous tool call failed with error: {error_message}
        Retries attempted: {retries}/{MAX_RETRIES}

        Original user question: "{user_question}"
        Failed tool: {failed_tool_calls[0]['name']} with args {failed_tool_calls[0]['args']}

        You MUST retry by making a tool call with corrected parameters.
        Do NOT provide a text response - make a tool call to answer the user's question.
        """
        state["messages"] += [SystemMessage(content=context)]
    else:
        state["status"] = ToolStatus.max_retries_reached
        context = f"""
        MAX RETRIES REACHED for question: "{user_question}". Do NOT make any more tool calls.
        Instead, provide your best answer based on available information.
        """
        state["messages"] += [SystemMessage(content=context)]

    return state
