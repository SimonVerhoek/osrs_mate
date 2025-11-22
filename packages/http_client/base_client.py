"""Generic HTTP client base class for API interactions."""

from abc import ABC, abstractmethod
from typing import Any, Literal

import httpx


class HTTPClientBase(ABC):
    """Abstract base class for HTTP API clients.

    Provides common HTTP request functionality that can be inherited by
    specific API client implementations.

    Subclasses must implement the prefetch_data method to define any
    initialization data loading behavior.
    """

    def __init__(self, base_url: str) -> None:
        """Initialize the HTTP client.

        Args:
            base_url (str): The base URL of the API server.
        """
        self._client = httpx.AsyncClient(base_url=base_url)

    @abstractmethod
    async def prefetch_data(self) -> None:
        """Prefetch any static data from the API.

        This method should be implemented by subclasses to define
        what data needs to be loaded during client initialization.

        Raises:
            httpx.HTTPStatusError: If the API request fails.
        """
        ...

    async def _request(
        self,
        method: Literal["GET", "POST"],
        path: str,
        params: dict | None = None,
        json: dict | None = None,
    ) -> dict[str, Any] | None:
        """Make an HTTP request to the API.

        Args:
            method: HTTP method to use ("GET" or "POST").
            path: API endpoint path.
            params: Query parameters for GET requests.
            json: JSON body for POST requests.

        Returns:
            Response data as a dictionary, or None if request failed.

        Raises:
            httpx.HTTPStatusError: If the API request fails.
        """
        req_params = {}
        if method == "GET" and params:
            req_params = {"params": params}
        elif method == "POST":
            req_params = {"json": json}

        resp = await self._client.request(method=method, url=path, **req_params)

        try:
            resp.raise_for_status()
            return resp.json()
        except httpx.HTTPStatusError:
            raise

    async def _get(self, path: str, params: dict | None = None):
        """Make a GET request to the API.

        Args:
            path: API endpoint path.
            params: Query parameters.

        Returns:
            Response data as a dictionary.
        """
        return await self._request(method="GET", path=path, params=params)

    async def _post(self, path: str, json: dict | None = None):
        """Make a POST request to the API.

        Args:
            path: API endpoint path.
            json: JSON request body.

        Returns:
            Response data as a dictionary.
        """
        return await self._request(method="POST", path=path, json=json)

    async def close(self) -> None:
        """Close the HTTP client and clean up resources.

        Should be called when the client is no longer needed to properly
        close network connections.
        """
        await self._client.aclose()
