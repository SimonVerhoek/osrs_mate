from enum import Enum
from typing import Annotated, TypedDict

from langchain_core.messages import BaseMessage
from langgraph.graph import add_messages


class ToolStatus(str, Enum):
    """
    Indicates the called tool's status
    """

    success = "success"
    failure = "failure"
    retry = "retry"
    max_retries_reached = "max_retries_reached"


class AgentState(TypedDict):
    """
    Represents the shared memory for our resilient agent.
    Includes fields to track tool output, error messages, and workflow status.
    """

    messages: Annotated[list[BaseMessage], add_messages]  # Conversation history
    tool_output: str  # To store the successful output from the simulated tool
    error_message: str  # To store details if a tool/process fails
    status: ToolStatus | None
    retries: int
