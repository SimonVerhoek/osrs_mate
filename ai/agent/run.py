import asyncio

from langchain_core.messages import HumanMessage

from ai.agent.graph import create_graph


async def main():
    graph = await create_graph()

    print("OSRS Agent (Stage 1). Type 'exit' to quit.")
    print("----------------------------------------")

    messages = []

    while True:
        user_input = input("\nYou: ")

        if user_input.strip().lower() in {"exit", "quit"}:
            break

        messages.append(HumanMessage(content=user_input))

        result = await graph.ainvoke({"messages": messages})

        for message in result["messages"]:
            message.pretty_print()

        # ai_msg = result["messages"][-1]
        #
        # print(f"\nAgent: {ai_msg.content}")

        messages = result["messages"]



if __name__ == "__main__":
    asyncio.run(main())
