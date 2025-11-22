import asyncio

from langchain_core.messages import HumanMessage

from ai.agent import dps_api
from ai.agent.utils import display_graph
from ai.agent.workflow import create_workflow


async def cli():
    """
    Starts an interactive CLi.
    """
    await dps_api.prefetch_data()

    workflow = await create_workflow()

    print("OSRS Agent (Stage 1). Type 'exit' to quit.")
    print("----------------------------------------")

    messages = []

    while True:
        user_input = input("\nYou: ")

        if user_input.strip().lower() in {"exit", "quit"}:
            break

        messages.append(HumanMessage(content=user_input))

        result = await workflow.ainvoke(
            {
                "messages": messages,
                "status": "",
                "tool_output": "",
                "error_message": "",
                "retries": 0,
            }
        )

        for message in result["messages"]:
            message.pretty_print()

        messages = result["messages"]


async def main():
    """
    Main function to test the workflow with a static question.
    """
    await dps_api.prefetch_data()

    workfllow = await create_workflow()

    await display_graph(workflow=workfllow)

    question = "How many types of goblins exist in OSRS?"
    # question = "How many bronze weapons are there?"
    # question = "What equipment exists in the category Whip?"
    # question = "What monsters have both the attributes rat and undead?"

    messages = [HumanMessage(content=question)]

    messages = await workfllow.ainvoke(
        {
            "messages": messages,
            "status": "",
            "tool_output": "",
            "error_message": "",
            "retries": 0,
        }
    )

    for message in messages["messages"]:
        message.pretty_print()


if __name__ == "__main__":
    # asyncio.run(cli())
    asyncio.run(main())
