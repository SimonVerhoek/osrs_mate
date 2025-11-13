# OSRS Mate

A comprehensive API for Old School RuneScape (OSRS) damage per second (DPS) calculations and combat analysis.

## Project Concept

This project leverages the [osrs-dps-calc](https://github.com/weirdgloop/osrs-dps-calc) submodule as a reference implementation for accurate DPS calculations. The submodule is maintained by Weirdgloop and provides well-tested, accurate combat calculation logic for OSRS.

### Architecture Overview

- **Submodule Integration**: The `externals/osrs-dps-calc` submodule remains as a Next.js web application
- **Logic Extraction**: We extract and adapt the calculation logic from the submodule to build our own API layer
- **API Service**: A TypeScript-based Express API that exposes DPS calculation functionality
- **Accuracy**: By using the well-maintained submodule as our source of truth, we ensure calculation accuracy

### Why This Approach?

1. **Accuracy**: The osrs-dps-calc project is actively maintained and thoroughly tested
2. **Up-to-date**: Regular updates ensure compatibility with game updates
3. **Community-driven**: Leverages the expertise of the OSRS community
4. **Flexibility**: We can build our own API interface while using proven calculation logic

## Project Structure

```
├── externals/
│   └── osrs-dps-calc/          # Submodule: Reference implementation
├── services/
│   └── dps-backend/            # Our TypeScript API service
├── scripts/                    # Build and utility scripts
└── private_plans/              # Development planning documents
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- Git with submodule support
- Docker (optional)

### Initial Setup

1. **Clone the repository with submodules:**
   ```bash
   git clone --recurse-submodules <repository-url>
   cd osrs_mate
   ```

2. **Update and build the DPS submodule:**
   ```bash
   make update-and-build-dps
   ```

3. **Set up the API service:**
   ```bash
   cd services/dps-backend
   npm install
   npm run dev
   ```

### Updating the Submodule

To pull the latest changes from the osrs-dps-calc submodule:

```bash
make update-and-build-dps
```

This command:
- Fetches latest changes from the submodule
- Updates to the latest main branch
- Rebuilds the submodule dependencies
- Commits the submodule update if changes exist

## API Endpoints

The API provides several endpoints for OSRS combat calculations:

- **Equipment API** (`/api/equipment`) - Search equipment, calculate bonuses
- **Monster API** (`/api/monsters`) - Monster database and raid scaling
- **DPS Calculation API** (`/api/dps`) - Core DPS calculations and comparisons  
- **Hit Calculation API** (`/api/hit`) - Accuracy and damage distribution

See `private_plans/dps_backend_setup.md` for detailed API specifications.

## Development

### Docker Development

```bash
docker-compose up --build
```

### Local Development

```bash
# Start the API service in development mode
cd services/dps-backend
npm run dev
```

## Contributing

When contributing to this project:

1. Keep the submodule updated to the latest version
2. Adapt calculation logic rather than modifying the submodule directly
3. Ensure API changes maintain compatibility with the underlying calculations
4. Test thoroughly against known OSRS combat scenarios

## License

This project adapts calculation logic from osrs-dps-calc. Please see the submodule's license for calculation-related code.