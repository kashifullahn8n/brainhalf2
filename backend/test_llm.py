import asyncio
from agent import get_agent_response
from llm_factory import get_llm

async def test_llm():
    try:
        from agent import init_checkpointer
        await init_checkpointer()
        print("Checkpointer initialized.")
        
        print("Testing agent response...")
        # Simulating a basic message
        response = await get_agent_response("Hello, what is Brainhalf?", "test-thread-id")
        print(f"Response: {response}")
    except Exception as e:
        print(f"Error during LLM test: {e}")

if __name__ == "__main__":
    asyncio.run(test_llm())
