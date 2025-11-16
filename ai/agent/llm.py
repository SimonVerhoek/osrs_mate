from langchain_core.callbacks import BaseCallbackHandler
from langchain_ollama import ChatOllama

from ai.tools.dps_tools import calculate_dps, get_equipment, get_monster, list_equipment, list_monsters


INSTALLED_OLLAMA_LLM = "llama3.1:8b"

tools = [list_equipment, get_equipment, list_monsters, get_monster, calculate_dps]
tools_by_name = {tool.name: tool for tool in tools}


class VerboseHandler(BaseCallbackHandler):
    def on_tool_start(self, tool, input, **kwargs):
        print(f"--- TOOL START: {tool.name} ---")
        print("Input:", input)

    def on_tool_end(self, output, **kwargs):
        print("--- TOOL END ---")
        print("Output:", output)

    def on_llm_start(self, serialized, prompts, **kwargs):
        print("=== LLM PROMPT ===")
        print(prompts[0])

    def on_llm_end(self, response, **kwargs):
        print("=== LLM OUTPUT ===")
        print(response.generations[0][0].text)


def get_llm():
    llm = ChatOllama(
        model=INSTALLED_OLLAMA_LLM,
        validate_model_on_init=True,
        temperature=0.5,
        callbacks=[VerboseHandler()],
    )

    llm_with_tools = llm.bind_tools(tools=tools)

    return llm_with_tools

# async def llm_node(state):
#     prompt = """
#     You are a helpful OSRS expert. You have played the game for many years, and know exactly how to help out,
#     whether the player is still a newbie or very experienced at the game. Always decide the BEST next tool call.
#
#     User query:
#     {state.user_query}
#
#     If a tool is required, respond in JSON:
#     {{
#         "tool_name": "...",
#         "tool_args": {{ ... }}
#     }}
#
#     If no tool is required, respond:
#     {{
#         "final_answer": "..."
#     }}
#     """
#
#     response = llm.invoke(input=prompt)
#
#     return response
