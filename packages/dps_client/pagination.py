from typing import Any, Callable


async def fetch_all_pages(
    fetch_func: Callable[..., Any],
    *args,
    page_arg: str = "page",
    limit_arg: str = "limit",
    limit: int = 50,
    **kwargs,
) -> list[Any]:
    """
    Fetch all pages from a paginated endpoint.

    fetch_func: async function that accepts page & limit kwargs and returns:
        { "data": [...], "pagination": { "page": int, "pages": int } }

    Returns a flattened list of all items across pages.

    Args:
        fetch_func (function): a function that accepts page & limit kwargs and returns:
        *args
        page_arg (str): the name of the page you want to fetch
        limit_arg (str): the name of the limit you want to fetch
        limit (int): the limit you want to fetch
        **kwargs
    """
    all_results = []
    page = 1

    while True:
        resp = await fetch_func(*args, **{**kwargs, page_arg: page, limit_arg: limit})
        all_results.extend(resp.data)
        if page >= resp.pagination.pages:
            break
        page += 1

    return all_results
