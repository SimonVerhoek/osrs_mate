from langchain_ollama import ChatOllama

from ai.agent.utils import VerboseHandler


INSTALLED_OLLAMA_LLM = "llama3.1:8b"
TEMPERATURE = 0.3


def get_local_llm() -> ChatOllama:
    llm = ChatOllama(
        model=INSTALLED_OLLAMA_LLM,
        validate_model_on_init=True,
        temperature=TEMPERATURE,
        callbacks=[VerboseHandler()],
    )
    return llm
