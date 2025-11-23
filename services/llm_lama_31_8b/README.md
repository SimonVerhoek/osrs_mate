# LLM Service (Llama 3.1 8B) 🧠

Ollama-based local language model service providing AI capabilities for the OSRS Mate agent.

## Overview

This service provides a containerized Ollama instance running the Llama 3.1 8B model for local AI inference. It serves as the language model backend for the Agent Service, enabling intelligent conversation and response generation.

## Model Information

- **Model**: Llama 3.1 8B
- **Provider**: Meta AI via Ollama
- **Context Length**: 128k tokens
- **Capabilities**: General conversation, instruction following, reasoning

## Architecture

The LLM service is designed to run locally without external API dependencies:

```
Agent Service ──HTTP──► Ollama Service ──► Llama 3.1 8B Model
     │                       │
     │                       ▼
     └──── Tool Results ──► Local Inference
```

## Configuration

### Docker Setup

The service can be configured via docker-compose.yml:

```yaml
llm_llama_31_8b:
  build: services/llm_lama_31_8b
  restart: always
  ports:
    - "11434:11434"
  volumes:
    - ~/.ollama:/root/.ollama
  environment:
    # Optional performance tuning
    OLLAMA_NUM_PARALLEL: 1
    OLLAMA_MAX_QUEUE: 8
    OLLAMA_FLASH_ATTENTION: 1  # Optimized for M1/M2 GPU
```

### Environment Variables

- `OLLAMA_NUM_PARALLEL`: Number of parallel requests (default: 1)
- `OLLAMA_MAX_QUEUE`: Maximum request queue size (default: 8)
- `OLLAMA_FLASH_ATTENTION`: Enable flash attention optimization (M1/M2 Macs)

## Development Setup

### Option 1: Docker Container (Recommended for CI/CD)

```bash
# Build and run the container
docker-compose up llm_llama_31_8b

# The service will be available on http://localhost:11434
```

### Option 2: Ollama Desktop (Recommended for Development)

1. **Install Ollama Desktop**:
   - Download from [ollama.com](https://ollama.com)
   - Install and start the application

2. **Pull the model**:
   ```bash
   ollama pull llama3.1:8b
   ```

3. **Verify the service**:
   ```bash
   curl http://localhost:11434/api/tags
   ```

## API Endpoints

The Ollama service provides a REST API compatible with OpenAI:

- **POST /api/generate**: Text generation
- **POST /api/chat**: Chat completions
- **GET /api/tags**: List available models
- **GET /api/version**: Service version info

## Usage Examples

### Direct API Call

```bash
curl -X POST http://localhost:11434/api/generate \
     -H "Content-Type: application/json" \
     -d '{
       "model": "llama3.1:8b",
       "prompt": "What is a dragon scimitar in OSRS?",
       "stream": false
     }'
```

### Chat Format

```bash
curl -X POST http://localhost:11434/api/chat \
     -H "Content-Type: application/json" \
     -d '{
       "model": "llama3.1:8b",
       "messages": [
         {"role": "user", "content": "Explain OSRS combat mechanics"}
       ],
       "stream": false
     }'
```

## Performance Considerations

### Hardware Requirements

- **Minimum**: 8GB RAM, 4-core CPU
- **Recommended**: 16GB RAM, 8-core CPU, GPU acceleration
- **Storage**: ~5GB for model weights

### Optimization Tips

1. **GPU Acceleration**: Enable if available (NVIDIA/Apple Silicon)
2. **Memory Management**: Tune `OLLAMA_NUM_PARALLEL` based on available RAM
3. **Queue Management**: Adjust `OLLAMA_MAX_QUEUE` for concurrent requests

## Model Management

### Available Models

```bash
# List installed models
ollama list

# Pull additional models
ollama pull llama3.1:70b  # Larger model for better performance

# Remove unused models
ollama rm llama3.1:8b
```

### Model Switching

To use a different model, update the environment configuration:

```env
OLLAMA_MODEL=llama3.1:70b
```

## Troubleshooting

### Common Issues

1. **Out of Memory**: Reduce `OLLAMA_NUM_PARALLEL` or switch to smaller model
2. **Slow Responses**: Enable GPU acceleration or upgrade hardware
3. **Connection Refused**: Ensure Ollama service is running and accessible

### Debugging

```bash
# Check service status
curl http://localhost:11434/api/version

# Monitor logs
docker-compose logs llm_llama_31_8b

# Test model inference
ollama run llama3.1:8b "Hello, world!"
```

## Integration with Agent Service

The Agent Service connects to this LLM service via:

```python
# Agent configuration
OLLAMA_BASE_URL = "http://host.docker.internal:11434"
OLLAMA_MODEL = "llama3.1:8b"
```

## Security Considerations

- **Local Inference**: All processing happens locally, no data leaves your system
- **No API Keys**: No external AI service dependencies
- **Network Access**: Only exposed on localhost by default
