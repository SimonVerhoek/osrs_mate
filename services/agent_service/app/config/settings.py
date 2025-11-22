from functools import lru_cache

from pydantic import ConfigDict, Field, AnyHttpUrl
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    dps_api_base_url: str = Field(
        ..., description="The base URL for the DPS API (e.g., https://api.example.com)"
    )

    model_config = ConfigDict(env_file=".env")


@lru_cache
def get_settings() -> Settings:
    """Get cached application settings instance."""
    return Settings()


class LLMConfig(BaseSettings):
    model: str
    base_url: str
    temperature: float
    streaming: bool

    class Config:
        env_file = ".env"
        env_prefix = "LLM_"


@lru_cache
def get_llm_config() -> LLMConfig:
    return LLMConfig()
