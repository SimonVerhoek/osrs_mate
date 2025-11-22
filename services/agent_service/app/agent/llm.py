from langchain_ollama import ChatOllama

from config.callback_handler import VerboseHandler
from config.settings import get_llm_config


llm_config = get_llm_config()


def get_local_llm() -> ChatOllama:
    llm = ChatOllama(
        model=llm_config.model,
        base_url=llm_config.base_url,
        temperature=llm_config.temperature,
        callbacks=[VerboseHandler()],
        validate_model_on_init=True,
    )
    return llm
