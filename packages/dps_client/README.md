# DPS Client Package 📡

Python client library for interacting with the DPS API service, providing type-safe access to OSRS equipment data, monster information, and DPS calculations.

## Overview

The DPS Client package provides a comprehensive Python interface to the DPS API service. It handles API communication, data validation, pagination, and error handling, making it easy to integrate OSRS data into other applications.

## Features

- **Type Safety**: Full Pydantic model validation
- **Async/Await**: Modern Python async patterns
- **Pagination**: Automatic handling of paginated responses
- **Error Handling**: Comprehensive HTTP error management
- **Validation**: Input validation for search parameters
- **Caching**: Efficient data retrieval for static endpoints

## Installation

This package is currently installed as a volume mount in Docker services. In the future, it will be packaged as a private library.

```bash
# Current development setup (via Docker volumes)
# See docker-compose.yml for volume configuration

# Future installation
pip install osrs-dps-client  # Not yet available
```

## Usage

### Basic Setup

```python
from dps_client import DPSBackendClient

# Initialize client
client = DPSBackendClient(base_url="http://localhost:8010")
```

### Equipment Operations

```python
# Search equipment
equipment_list = await client.list_equipment(
    name="dragon",
    category="weapons",
    page=1,
    limit=50
)

# Get specific equipment
dragon_scim = await client.get_equipment(1333)

# Get equipment categories
categories = await client.list_equipment_categories()
```

### Monster Operations

```python
# Search monsters
monsters = await client.list_monsters(
    name="dragon",
    combat_level_min=100,
    combat_level_max=200,
    attributes=["dragon", "fire"],
    limit=25
)

# Get specific monster
abyssal_demon = await client.get_monster(415)

# Get monster attributes
attributes = await client.list_monster_attributes()
```

### DPS Calculations

```python
# Calculate DPS
dps_result = await client.calculate_dps({
    "player": {
        "name": "Test Player",
        "skills": {"atk": 99, "str": 99, "def": 99},
        "equipment": {
            "weapon": {"id": 1333, "name": "Dragon scimitar"}
        },
        "prayers": [],
        "style": {"name": "Accurate"}
    },
    "monster": {
        "id": 415,
        "name": "Abyssal demon"
    },
    "opts": {}
})

print(f"DPS: {dps_result.dps}")
print(f"Accuracy: {dps_result.accuracy}")
print(f"Max Hit: {dps_result.max_hit}")
```

## Data Models

### Equipment Model

```python
from dps_client.schemas.equipment import Equipment

class Equipment(BaseModel):
    id: int
    name: str
    version: str | None = None
    slot: str | None = None
    image: str | None = None
    speed: int | None = None
    category: str | None = None
    isTwoHanded: bool | None = None
```

### Monster Model

```python
from dps_client.schemas.monster import Monster

class Monster(BaseModel):
    id: int
    name: str
    version: str | None = None
    image: str | None = None
    size: int
    speed: int
    maxHit: int | None = None
    style: str | None = None
    skills: dict
    offensive: dict
    defensive: dict
    attributes: list[str]
    weakness: dict | None = None
    immunities: dict
    inputs: dict
```

### DPS Calculation Models

```python
from dps_client.schemas.dps_calculation import (
    DPSCalculationRequest,
    DPSCalculationResponse
)

class DPSCalculationResponse(BaseModel):
    dps: float
    accuracy: float
    maxHit: int
    ttk: float
    player: str
    monster: str
```

## Advanced Features

### Pagination Handling

```python
# Automatic pagination - fetches all results
all_equipment = await client.list_equipment(
    category="weapons",
    fetch_all=True  # Automatically handles pagination
)

# Manual pagination control
page_1 = await client.list_equipment(page=1, limit=50)
page_2 = await client.list_equipment(page=2, limit=50)
```

### Error Handling

```python
from dps_client import DPSBackendClient
from httpx import HTTPError

try:
    equipment = await client.get_equipment(99999)
except HTTPError as e:
    if e.response.status_code == 404:
        print("Equipment not found")
    else:
        print(f"API error: {e}")
```

### Validation

```python
# Input validation for search parameters
try:
    monsters = await client.list_monsters(
        combat_level_min=50,
        combat_level_max=25  # Invalid: min > max
    )
except ValueError as e:
    print(f"Validation error: {e}")
```

## Project Structure

```
packages/dps_client/
├── __init__.py
├── client.py              # Main DPSBackendClient class
├── pagination.py          # Pagination utilities
└── schemas/
    ├── __init__.py
    ├── equipment.py       # Equipment data models
    ├── monster.py         # Monster data models
    ├── dps_calculation.py # DPS request/response models
    └── pagination.py      # Pagination response models
```

## Dependencies

- **httpx**: Async HTTP client
- **pydantic**: Data validation and serialization

## Configuration

The client can be configured with various options:

```python
client = DPSBackendClient(
    base_url="http://localhost:8010",
    timeout=30.0,  # Request timeout in seconds
    retries=3,     # Number of retry attempts
)
```

## Integration Examples

### With LangGraph Agent

```python
# Tool integration for the Agent Service
from dps_client import DPSBackendClient

class EquipmentTool:
    def __init__(self):
        self.client = DPSBackendClient(
            base_url=settings.dps_api_base_url
        )

    async def search_equipment(self, query: str) -> list[Equipment]:
        return await self.client.list_equipment(name=query)
```

### Standalone Application

```python
import asyncio
from dps_client import DPSBackendClient

async def main():
    client = DPSBackendClient("http://localhost:8010")

    # Get all weapons
    weapons = await client.list_equipment(category="weapons")

    for weapon in weapons.data:
        print(f"Weapon: {weapon.name} (ID: {weapon.id})")

if __name__ == "__main__":
    asyncio.run(main())
```

## Future Enhancements

- **Caching**: Local caching for frequently accessed data
- **Rate Limiting**: Built-in rate limiting for API protection
- **Retry Logic**: Advanced retry strategies with exponential backoff
- **Streaming**: Support for streaming responses
- **Offline Mode**: Local data fallback when API is unavailable
