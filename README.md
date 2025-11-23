# OSRS Mate 🛡️⚔️

A helpful AI companion for Old School RuneScape (OSRS) that provides intelligent answers to questions about monsters, equipment, and damage calculations. Built with a microservices architecture using FastAPI, LangGraph, and local LLMs.

## 🎯 Project Goals

OSRS Mate aims to be your go-to assistant for:
- **Monster Information**: Combat levels, weaknesses, locations, drops, and attributes
- **Equipment Details**: Stats, bonuses, requirements, and comparisons
- **DPS Calculations**: Damage per second analysis for different combat setups
- **Strategic Advice**: Combat recommendations and optimization suggestions

## 🏗️ Architecture

The project uses a microservices architecture with the following components:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Agent Service │    │    DPS API      │    │   LLM Service   │
│   (LangGraph)   │◄──►│   (FastAPI)     │    │   (Ollama)      │
│   Port: 8000    │    │   Port: 8010    │    │   Port: 11434   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         ▲                       ▲
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│  Shared Client  │    │  OSRS Data      │
│   Packages      │    │  (Submodule)    │
│                 │    │                 │
└─────────────────┘    └─────────────────┘
```

### Services

- **Agent Service**: Conversational AI agent using LangGraph workflows
- **DPS API**: FastAPI service for equipment/monster data and DPS calculations
- **LLM Service**: Local Ollama instance running Llama 3.1 8B model
- **Shared Packages**: Reusable client libraries for HTTP communication

## 🚀 Getting Started

### Prerequisites

1. **Docker & Docker Compose**: For running the containerized services
2. **Ollama Desktop**: For the local LLM service
3. **Git**: For cloning the repository with submodules

### Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone --recursive <repository-url>
   cd osrs_mate
   ```

2. **Install Ollama Desktop**:
   - Download from [ollama.com](https://ollama.com)
   - Install and start the application
   - The service will run on `localhost:11434`

3. **Pull the required LLM model**:
   ```bash
   ollama pull llama3.1:8b
   ```

4. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

   Fill in the necessary values in `.env`:
   ```env
   # LLM Configuration
   OLLAMA_BASE_URL=http://host.docker.internal:11434
   OLLAMA_MODEL=llama3.1:8b

   # DPS API Configuration
   DPS_API_BASE_URL=http://host.docker.internal:8010

   # Agent Configuration
   AGENT_DEBUG=true
   ```

5. **Start the services**:
   ```bash
   docker-compose up --build
   ```

### Accessing the Services

- **Agent Service**: `http://localhost:8000` - Main conversational interface
- **DPS API**: `http://localhost:8010` - Equipment and DPS calculation API
- **API Documentation**: `http://localhost:8010/docs` - Auto-generated API docs

## 📋 Development Roadmap

### Current To-Do List

- [ ] **Convert flaky dps-backend into FastAPI-based dps_api**
  - Port TypeScript calculation logic to Python
  - Implement complete API compatibility
  - Add comprehensive data models

- [ ] **Research and implement multi-tool use**
  - Enable parallel tool execution in LangGraph workflows
  - Optimize agent response times
  - Improve complex query handling

- [ ] **Add more tooling to search the OSRS wiki for more information**
  - Implement wiki scraping capabilities
  - Add real-time information retrieval
  - Enhance knowledge base beyond static data

- [ ] **Write tests**
  - Unit tests for all services
  - Integration tests for API endpoints
  - Agent workflow testing

- [ ] **Build CI/CD pipeline**
  - Automated testing on pull requests
  - Container image building and publishing
  - Turn packages in `packages/` into private libraries

- [ ] **Implement user-friendly front end**
  - Web interface for casual users
  - Mobile-responsive design
  - Real-time chat interface

## 🔧 Development

### Project Structure

```
osrs_mate/
├── services/
│   ├── agent_service/     # LangGraph conversational agent
│   ├── dps_api/          # Python FastAPI DPS service
│   ├── dps-backend/      # Legacy TypeScript service
│   └── llm_lama_31_8b/   # Ollama container configuration
├── packages/
│   ├── dps_client/       # DPS API client library
│   └── http_client/      # Base HTTP client
├── externals/
│   └── osrs-dps-calc/    # OSRS DPS calculation submodule
└── private_plans/        # Development documentation
```

### Adding New Features

1. **For Agent Capabilities**: Modify `services/agent_service/app/tools/`
2. **For DPS Features**: Update `services/dps_api/app/`
3. **For Shared Logic**: Add to `packages/`

### Running Individual Services

Each service can be run independently for development:

```bash
cd services/agent_service
poetry install
poetry run uvicorn app.main:app --reload

cd services/dps_api
poetry install
poetry run uvicorn app.main:app --reload
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a pull request

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [OSRS DPS Calculator](https://github.com/weirdgloop/osrs-dps-calc) for the core calculation logic
- [LangGraph](https://github.com/langchain-ai/langgraph) for the agent framework
- [FastAPI](https://fastapi.tiangolo.com/) for the API framework
- [Ollama](https://ollama.com/) for local LLM capabilities
