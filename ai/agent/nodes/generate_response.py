from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

from ai.agent.llm import get_local_llm
from ai.agent.state import AgentState


async def generate_response_node(state: AgentState) -> AgentState:
    """
    Generates a final, user-facing response using the successful tool output.
    """
    print("\n--- Node: generate_response_node (Success Path) ---")
    tool_output = state["tool_output"]

    # Original question is always the first HumanMessage
    user_question = state["messages"][0].content

    system_context = """
    You are an OSRS expert. Answer questions using provided tool data.

    METADATA-FIRST APPROACH:
    1. If the data contains "count" field and the question asks "how many", use that count directly
    2. If the data contains "summary" field, check if it answers the question
    3. Only analyze other fields if metadata doesn't provide the answer

    RESPONSE RULES:
    - For count questions ("how many", "number of"), respond naturally: "There are X [item types]"
    - For existence questions ("does X exist"), respond: "Yes, [item] exists" or "No, [item] doesn't exist"
    - For descriptive questions, be conversational but concise
    - Use the context from the original question in your answer
    - Never explain your reasoning or mention the data structure

    EXAMPLES:
    Question: "How many types of goblins exist?"
    Data: {"count": 15, "summary": "Found 15 results"}
    Answer: "There are 15 types of goblins.]"

    Question: "How many dragon weapons are there?"
    Data: {"count": 8, "summary": "Found 8 dragon weapons"}
    Answer: "There are 8 dragon weapons."

    Question: "Does an item named "Abyssal Whip" exist?"
    Data: {"count": 1, "items": [{"name": "Abyssal whip"}]}
    Answer: "Yes, the Abyssal Whip exists."
    """

    user_prompt = f"""
    Question: {user_question}

    Tool Data: {tool_output}

    Instructions:
    1. Look for "count" or "summary" fields first
    2. Extract the direct answer to the question
    3. Respond with just the answer - no explanation needed
    """
    # human_message = f"Question: {user_question}\n\nSearch Result:\n{tool_output}"

    llm = get_local_llm()

    response = await llm.ainvoke(
        [SystemMessage(content=system_context), HumanMessage(content=user_prompt)]
    )
    final_answer = response.content.strip()

    from pprint import pprint

    print()
    print()
    print(f"Tool output being sent to LLM: '{tool_output}'")
    print(f"User question: '{user_question}'")
    # print(f"System message being sent: '{system_message}'")
    print(f"Raw LLM response: {response}")
    print(f"Response content: '{response.content}'")
    pprint(f"  Final Answer generated: {final_answer}")
    print()
    print()

    state["messages"] += [AIMessage(content=final_answer)]

    return state
