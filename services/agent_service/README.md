# Agent Service 🤖

LangGraph-powered conversational AI agent that provides intelligent OSRS assistance through natural language interactions.

## Overview

The Agent Service is the main interface for users to interact with OSRS Mate. It uses LangGraph workflows to orchestrate tool usage and provide intelligent responses about OSRS monsters, equipment, and combat strategies.

## Architecture

### Core Components

- **LangGraph Workflow**: State-based conversation management
- **Tool Integration**: Equipment, monster, and DPS calculation tools
- **LLM Integration**: Ollama-powered language model
- **State Management**: Conversation context and memory

### Workflow Structure

```
User Input → Call Tool → LLM Processing → Should Continue? → Generate Response
     ↑                                           ↓
     └──────────── Error Handler ←──────────────┘
```

## Features

### Available Tools

1. **Equipment Tools**:
   - `list_equipment`: Search equipment with filtering
   - `list_equipment_categories`: Get valid equipment categories
   - `get_equipment`: Get specific equipment details

2. **Monster Tools**:
   - `list_monsters`: Search monsters with advanced filtering
   - `list_monster_attributes`: Get valid monster attributes
   - `get_monster`: Get specific monster details

3. **DPS Tools**:
   - `calculate_dps`: Perform damage-per-second calculations

## Project Structure

```
services/agent_service/
├── app/
│   ├── main.py              # FastAPI application entry point
│   ├── agent/
│   │   ├── __init__.py      # Agent initialization and DPS client setup
│   │   ├── llm.py          # Ollama LLM configuration
│   │   ├── state.py        # LangGraph state management
│   │   ├── workflow.py     # LangGraph workflow definition
│   │   ├── utils.py        # Agent utility functions
│   │   └── nodes/          # Workflow node implementations
│   │       ├── call_llm.py        # LLM interaction node
│   │       ├── call_tool.py       # Tool execution node
│   │       ├── error_handler.py   # Error handling node
│   │       ├── generate_response.py  # Response generation node
│   │       └── should_continue.py    # Flow control node
│   ├── config/
│   │   ├── settings.py     # Environment configuration
│   │   └── callback_handler.py  # LangChain callback handling
│   └── tools/              # LangChain tool implementations
│       ├── dps.py         # DPS calculation tools
│       ├── equipment.py   # Equipment search tools
│       ├── monsters.py    # Monster search tools
│       ├── utils.py       # Tool utilities
│       └── schemas/       # Tool input/output schemas
├── Dockerfile
└── pyproject.toml
```

## API Endpoints

- **POST /agent/chat**: Main conversation endpoint
- **GET /health**: Service health check

## Configuration

The service is configured through environment variables:

```env
# LLM Configuration
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3.1:8b

# DPS API Configuration
DPS_API_BASE_URL=http://host.docker.internal:8010

# Agent Configuration
AGENT_DEBUG=true
```

## Development

### Local Development

```bash
cd services/agent_service
poetry install
poetry run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Docker Development

```bash
docker-compose up agent_service
```

### Adding New Tools

1. Create tool implementation in `app/tools/`
2. Add input/output schemas in `app/tools/schemas/`
3. Register tool in agent workflow
4. Update tool documentation

### Testing

```bash
# Run tests
poetry run pytest

# Test specific tool
poetry run pytest tests/test_tools.py::test_equipment_search
```

## Usage Examples

### Chat API

```bash
curl -X POST "http://localhost:8000/agent/chat" \
     -H "Content-Type: application/json" \
     -d '{"message": "What is the max hit of a dragon scimitar?"}'
```

### Response Format

```json
{
  "response": "The dragon scimitar has a max hit that depends on your strength level and other bonuses...",
  "tools_used": ["get_equipment", "calculate_dps"],
  "conversation_id": "uuid-string"
}
```

## Key Dependencies

- **FastAPI**: Web framework
- **LangGraph**: Workflow orchestration
- **LangChain**: Tool framework
- **Pydantic**: Data validation
- **httpx**: HTTP client for DPS API communication
