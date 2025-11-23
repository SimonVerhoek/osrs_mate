# DPS API Service ⚔️

FastAPI-based service providing OSRS equipment data, monster information, and damage-per-second calculations.

## Overview

The DPS API Service is a Python FastAPI service that replaces the legacy TypeScript dps-backend. It provides comprehensive APIs for OSRS combat calculations, equipment searches, and monster data retrieval.

## Current Status

🚧 **Under Development** - This service is being actively developed to replace the existing dps-backend service.

### Implementation Progress

- [x] Basic FastAPI structure
- [x] Health endpoint
- [ ] Complete Pydantic data models
- [ ] Equipment API endpoints
- [ ] Monster API endpoints
- [ ] DPS calculation engine
- [ ] Data loading from JSON files
- [ ] Complete API compatibility with dps-backend

## Architecture

### Planned Structure

```
services/dps_api/app/
├── main.py                 # FastAPI application entry point
├── core/
│   └── settings.py         # Configuration management
├── data/
│   ├── loaders.py          # JSON data loading at startup
│   ├── equipment.json      # Equipment database
│   ├── monsters.json       # Monster database
│   ├── spells.json         # Magic spells data
│   └── equipment_aliases.json  # Equipment variant mapping
├── models/
│   ├── equipment.py        # Equipment Pydantic models
│   ├── monster.py          # Monster Pydantic models
│   ├── dps.py             # DPS calculation models
│   ├── player.py          # Player configuration models
│   └── common.py          # Shared model components
├── api/
│   ├── health.py          # Health check endpoint
│   ├── equipment.py       # Equipment API endpoints
│   ├── monster.py         # Monster API endpoints
│   ├── dps.py            # DPS calculation endpoints
│   └── root.py           # API information endpoint
├── calc/
│   ├── safe_calc.py       # Main calculation wrapper
│   ├── player_vs_npc.py   # Core DPS calculation logic
│   ├── equipment_utils.py # Equipment processing utilities
│   ├── monster_utils.py   # Monster processing utilities
│   └── constants.py       # Game constants and formulas
└── utils/
    ├── pagination.py      # Pagination utilities
    └── validation.py      # Input validation helpers
```

## Planned API Endpoints

### Unprotected Endpoints
- `GET /health` - Service health check
- `GET /docs` - OpenAPI documentation

### API Endpoints (with /api prefix)
- `GET /api/` - API service information
- `POST /api/dps/calculate` - Core DPS calculation
- `GET /api/equipment` - Equipment listing with search/filtering
- `GET /api/equipment/{id}` - Single equipment lookup
- `GET /api/equipment/categories` - Available equipment categories
- `GET /api/monster` - Monster listing with advanced search
- `GET /api/monster/{id}` - Single monster lookup
- `GET /api/monster/attributes` - Available monster attributes

## Data Models

### Equipment Model (Planned)
```python
class Equipment(BaseModel):
    id: int
    name: str
    version: str | None = None
    slot: str | None = None
    category: str | None = None
    isTwoHanded: bool | None = None
    bonuses: Dict[str, int] | None = None      # str, ranged_str, magic_str, prayer
    offensive: Dict[str, int] | None = None     # stab, slash, crush, magic, ranged
    defensive: Dict[str, int] | None = None     # stab, slash, crush, magic, ranged
    speed: int | None = None
    image: str | None = None
```

### Monster Model (Planned)
```python
class Monster(BaseModel):
    id: int
    name: str
    version: str | None = None
    level: int | None = None
    size: int
    speed: int
    maxHit: int | None = None
    style: str | None = None
    skills: Dict[str, int]          # atk, def, hp, magic, ranged, str
    offensive: Dict[str, int]       # Complete offensive stats
    defensive: Dict[str, int]       # Complete defensive stats
    attributes: List[str]
    immunities: Dict[str, Any]
    inputs: Dict[str, Any]
```

### DPS Response Model (Planned)
```python
class DPSCalculationResponse(BaseModel):
    dps: float
    accuracy: float
    maxHit: int
    ttk: float                      # Time to kill
    player: str                     # Player name
    monster: str                    # Monster name
```

## Configuration

Environment variables:
```env
DPS_API_BASE_URL=http://host.docker.internal:8010
```

## Development

### Local Development

```bash
cd services/dps_api
poetry install
poetry run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Docker Development

```bash
docker-compose up dps_api
```

### Current Implementation

The service currently provides:
- Basic FastAPI application structure
- Health endpoint at `/health`
- Auto-generated OpenAPI docs at `/docs`

## Migration from TypeScript Service

This service is designed to provide complete API compatibility with the existing TypeScript dps-backend service. Key considerations:

1. **Data Source**: Copy JSON data files from the osrs-dps-calc submodule
2. **Calculation Logic**: Port TypeScript calculation classes to Python
3. **API Compatibility**: Maintain identical request/response formats
4. **Performance**: In-memory data loading for fast responses

## Dependencies

- **FastAPI**: Web framework
- **Pydantic**: Data validation and serialization
- **Uvicorn**: ASGI server
- **Python Built-ins**: JSON processing, mathematical calculations

No additional dependencies required - the service uses Python's built-in capabilities for all core functionality.
