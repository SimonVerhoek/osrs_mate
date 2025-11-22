from typing import Any, Generic, TypedDict, TypeVar

from pydantic import BaseModel


T = TypeVar("T", bound=BaseModel)


class ToolListResult(BaseModel, Generic[T]):
    """
    Generic return model for sharing a list of Basemodel objects.
    """

    count: int
    summary: str
    results: list[T]


class ToolListResultDict(TypedDict):
    """
    Type to represent dumped version of ToolListResult.
    """

    count: int
    summary: str
    results: list[dict[str, Any]]


async def add_metadata(result: list[BaseModel]) -> ToolListResult:
    """
    Add metadata to a given list of results, so LLMs can interpret the data better.

    Args:
        result (list[BaseModel]): the results to return

    Returns:
        ToolListResult: the result, including some metadata
    """
    count = len(result)

    return ToolListResult(count=count, summary=f"Found {count} results.", results=result)
