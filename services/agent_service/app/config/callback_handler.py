from typing import Any
from uuid import UUID

from langchain_core.callbacks import BaseCallbackHandler


class VerboseHandler(BaseCallbackHandler):
    def on_tool_start(self, tool, input, **kwargs):
        print(f"--- TOOL START: {tool.name} ---")
        print("Input:", input)

    def on_tool_end(self, output, **kwargs):
        print("--- TOOL END ---")
        print("Output:", output)

    def on_tool_error(
        self,
        error: BaseException,
        *,
        run_id: UUID,
        parent_run_id: UUID | None = None,
        **kwargs: Any,
    ) -> Any:
        print(f"--- TOOL ERROR: {error} ---")

    def on_llm_start(self, serialized, prompts, **kwargs):
        print("=== LLM PROMPT ===")
        print(prompts[0])

    def on_llm_end(self, response, **kwargs):
        print("=== LLM OUTPUT ===")
        print(response.generations[0][0].text)
