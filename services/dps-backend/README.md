# DPS Backend Service (Legacy) 📊

TypeScript Next.js-based API service for OSRS equipment data, monster information, and damage calculations.

## Status

⚠️ **Legacy Service** - This service is being replaced by the new Python FastAPI-based `dps_api` service.

## Overview

The DPS Backend Service is a Next.js API service that provides comprehensive OSRS combat calculation endpoints. It uses the osrs-dps-calc submodule as the foundation for accurate damage calculations.

## Features

### API Endpoints

- **Equipment APIs**:
  - `GET /api/equipment` - Equipment search with pagination
  - `GET /api/equipment/{id}` - Single equipment lookup
  - `GET /api/equipment/categories` - Available categories

- **Monster APIs**:
  - `GET /api/monster` - Monster search with filtering
  - `GET /api/monster/{id}` - Single monster lookup
  - `GET /api/monster/search` - Advanced monster search
  - `GET /api/monster/attributes` - Available attributes

- **DPS Calculation**:
  - `POST /api/dps/calculate` - Core DPS calculation endpoint

- **Utility**:
  - `GET /api/health` - Service health check
  - `GET /api/` - API information
  - `GET /api/swagger` - OpenAPI specification

## Project Structure

```
services/dps-backend/
├── pages/
│   └── api/               # Next.js API routes
│       ├── dps/
│       │   └── calculate.ts     # DPS calculation endpoint
│       ├── equipment/
│       │   ├── index.ts         # Equipment search
│       │   ├── [id].ts          # Single equipment lookup
│       │   └── categories.ts    # Equipment categories
│       ├── monster/
│       │   ├── index.ts         # Monster search
│       │   ├── [id].ts          # Single monster lookup
│       │   ├── search.ts        # Advanced monster search
│       │   └── attributes.ts    # Monster attributes
│       ├── health.ts            # Health check
│       ├── index.ts             # API root information
│       └── swagger.ts           # OpenAPI spec
├── utils/                 # Business logic utilities
│   ├── SafePlayerVsNPCCalc.ts   # Main calculation wrapper
│   ├── PatchedPlayerVsNPCCalc.ts # Core calculation logic
│   ├── equipmentUtils.ts        # Equipment search/filtering
│   ├── monsterUtils.ts          # Monster search/validation
│   ├── constantsBridge.ts       # Constants from submodule
│   └── constantsWrapper.ts      # Constants utilities
├── externals/
│   └── osrs-dps-calc/     # Git submodule with calculation logic
├── package.json
├── tsconfig.json
├── next.config.js
└── Dockerfile
```

## Key Components

### Calculation Engine

The service leverages calculation logic from the osrs-dps-calc submodule:

- **SafePlayerVsNPCCalc**: Main calculation wrapper with error handling
- **PatchedPlayerVsNPCCalc**: Core DPS calculation implementation
- **Equipment/Monster Utils**: Data processing and validation

### Data Management

- **In-memory Loading**: JSON data loaded at startup for fast access
- **Equipment Database**: Complete equipment stats and bonuses
- **Monster Database**: Comprehensive monster information
- **Search/Filtering**: Advanced search capabilities with pagination

## API Response Examples

### DPS Calculation Response
```json
{
  "dps": 12.5,
  "accuracy": 0.85,
  "maxHit": 25,
  "ttk": 8.2,
  "player": "Test Player",
  "monster": "Abyssal demon"
}
```

### Equipment Search Response
```json
{
  "data": [
    {
      "id": 1,
      "name": "Dragon scimitar",
      "category": "weapons",
      "slot": "weapon"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1,
    "totalPages": 1
  }
}
```

## Development

### Local Development

```bash
cd services/dps-backend
npm install
npm run dev
```

The service will start on port 3000.

### Docker Development

```bash
docker-compose up dps-backend
```

Note: The service is currently commented out in docker-compose.yml as it's being replaced.

## Migration Notes

This service is being replaced by the Python FastAPI service (`dps_api`) for improved:

- **Performance**: Faster startup and response times
- **Maintainability**: Simpler Python codebase
- **Integration**: Better compatibility with the Python-based agent service
- **Development Experience**: Consistent tooling across services

### Key Features Being Migrated

1. ✅ All API endpoints and response formats
2. ✅ Complete calculation logic porting
3. ✅ Equipment and monster search functionality
4. ✅ Comprehensive data models
5. ✅ OpenAPI documentation generation

## Dependencies

- **Next.js**: Web framework and API routing
- **TypeScript**: Type safety and development experience
- **OSRS DPS Calc**: Submodule for calculation logic

## Configuration

The service uses environment variables for configuration, though most settings are currently hardcoded during the migration period.
