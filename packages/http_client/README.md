# HTTP Client Package 🌐

Base HTTP client library providing common functionality for making async HTTP requests across OSRS Mate services.

## Overview

The HTTP Client package provides a foundational base class for building HTTP client libraries. It standardizes HTTP communication patterns, error handling, and request/response processing across all services in the OSRS Mate ecosystem.

## Features

- **Async/Await**: Modern Python async HTTP patterns
- **Error Handling**: Comprehensive HTTP error management
- **Request Logging**: Optional request/response logging
- **Type Safety**: Full type hints and validation
- **Retry Logic**: Configurable retry strategies
- **Timeout Management**: Request timeout handling

## Architecture

```
DPSBackendClient ──inherits──► HTTPClientBase ──uses──► httpx.AsyncClient
                                      │
LLMClient        ──inherits──► ────────┘
                                      │
OtherClients     ──inherits──► ────────┘
```

## Usage

### Base Client Implementation

```python
from http_client import HTTPClientBase
import httpx

class CustomAPIClient(HTTPClientBase):
    def __init__(self, base_url: str):
        super().__init__(base_url=base_url)

    async def get_data(self, endpoint: str) -> dict:
        return await self.get(endpoint)

    async def create_resource(self, endpoint: str, data: dict) -> dict:
        return await self.post(endpoint, json=data)
```

### Direct Usage

```python
from http_client import HTTPClientBase

# Initialize client
client = HTTPClientBase(base_url="http://api.example.com")

# Make requests
data = await client.get("/api/endpoint")
result = await client.post("/api/create", json={"key": "value"})
```

## Base Client API

### Core Methods

```python
class HTTPClientBase:
    async def get(
        self,
        url: str,
        params: dict | None = None,
        headers: dict | None = None,
        timeout: float | None = None
    ) -> dict:
        """Make GET request"""

    async def post(
        self,
        url: str,
        json: dict | None = None,
        data: dict | None = None,
        headers: dict | None = None,
        timeout: float | None = None
    ) -> dict:
        """Make POST request"""

    async def put(self, url: str, **kwargs) -> dict:
        """Make PUT request"""

    async def delete(self, url: str, **kwargs) -> dict:
        """Make DELETE request"""
```

### Configuration

```python
client = HTTPClientBase(
    base_url="http://localhost:8010",
    timeout=30.0,           # Default request timeout
    retries=3,              # Retry attempts
    retry_delay=1.0,        # Delay between retries
    headers={"User-Agent": "OSRS-Mate/1.0"}  # Default headers
)
```

## Error Handling

### HTTP Error Management

The base client provides comprehensive error handling:

```python
from http_client import HTTPClientBase
from httpx import HTTPError, HTTPStatusError

try:
    data = await client.get("/api/endpoint")
except HTTPStatusError as e:
    if e.response.status_code == 404:
        print("Resource not found")
    elif e.response.status_code == 500:
        print("Server error")
    else:
        print(f"HTTP {e.response.status_code}: {e.response.text}")
except HTTPError as e:
    print(f"Request failed: {e}")
```

### Custom Error Handling

```python
class CustomAPIClient(HTTPClientBase):
    async def _handle_response_error(self, response: httpx.Response):
        """Override for custom error handling"""
        if response.status_code == 422:
            # Handle validation errors
            error_detail = response.json()
            raise ValueError(f"Validation error: {error_detail}")

        # Fall back to default error handling
        super()._handle_response_error(response)
```

## Advanced Features

### Request Logging

```python
import logging

# Enable request logging
logging.basicConfig(level=logging.DEBUG)

client = HTTPClientBase(
    base_url="http://localhost:8010",
    enable_logging=True  # Log all requests/responses
)
```

### Custom Headers

```python
# Global headers
client = HTTPClientBase(
    base_url="http://localhost:8010",
    headers={"Authorization": "Bearer token"}
)

# Per-request headers
data = await client.get(
    "/api/endpoint",
    headers={"X-Custom-Header": "value"}
)
```

### Timeout Configuration

```python
# Global timeout
client = HTTPClientBase(base_url="...", timeout=60.0)

# Per-request timeout
data = await client.get("/api/slow-endpoint", timeout=120.0)
```

## Project Structure

```
packages/http_client/
├── __init__.py           # Package exports
├── base_client.py        # HTTPClientBase implementation
└── py.typed             # Type hint marker
```

## Implementation Details

### HTTPClientBase Class

```python
from typing import Any, Dict, Optional
import httpx

class HTTPClientBase:
    """Base class for HTTP client implementations"""

    def __init__(
        self,
        base_url: str,
        timeout: float = 30.0,
        retries: int = 3,
        **kwargs
    ):
        self.base_url = base_url.rstrip('/')
        self.timeout = timeout
        self.retries = retries

        # Initialize httpx client
        self.client = httpx.AsyncClient(
            base_url=self.base_url,
            timeout=timeout,
            **kwargs
        )
```

### Response Processing

```python
async def _process_response(self, response: httpx.Response) -> dict:
    """Process HTTP response and handle errors"""
    try:
        response.raise_for_status()
        return response.json()
    except httpx.HTTPStatusError as e:
        self._handle_response_error(response)
        raise
```

## Integration Examples

### DPS Client Integration

```python
from http_client import HTTPClientBase

class DPSBackendClient(HTTPClientBase):
    def __init__(self, base_url: str = "http://localhost:8010"):
        super().__init__(base_url=base_url)

    async def list_equipment(self, **params) -> dict:
        return await self.get("/api/equipment", params=params)

    async def calculate_dps(self, calculation_data: dict) -> dict:
        return await self.post("/api/dps/calculate", json=calculation_data)
```

### LangGraph Tool Integration

```python
from http_client import HTTPClientBase

class LLMAPIClient(HTTPClientBase):
    async def generate_text(self, prompt: str, model: str = "llama3.1:8b") -> dict:
        return await self.post("/api/generate", json={
            "model": model,
            "prompt": prompt,
            "stream": False
        })
```

## Dependencies

- **httpx**: Async HTTP client library
- **typing**: Type hint support (Python 3.8+)

## Best Practices

### Client Implementation

1. **Inherit from HTTPClientBase**: Always extend the base class
2. **Override Error Handling**: Customize error handling for specific APIs
3. **Use Type Hints**: Maintain type safety throughout
4. **Handle Timeouts**: Configure appropriate timeouts for different endpoints

### Error Handling

1. **Specific Exceptions**: Catch specific HTTP status codes
2. **Retry Logic**: Implement retry for transient failures
3. **Logging**: Log errors for debugging and monitoring
4. **Graceful Degradation**: Handle failures gracefully

### Performance

1. **Connection Pooling**: httpx automatically pools connections
2. **Timeout Configuration**: Set appropriate timeouts
3. **Async Context**: Use async context managers when appropriate
4. **Resource Cleanup**: Properly close clients when done

## Future Enhancements

- **Circuit Breaker**: Automatic failure detection and recovery
- **Metrics Collection**: Request timing and success rate metrics
- **Response Caching**: Built-in caching for GET requests
- **Authentication**: Built-in support for common auth patterns
- **Request Middleware**: Plugin system for request/response processing
