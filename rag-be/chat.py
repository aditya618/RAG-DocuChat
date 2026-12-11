from google import genai
from google.genai import types
from dotenv import load_dotenv
from langchain_qdrant import QdrantVectorStore
from vector_db_config import vector_store_config

load_dotenv()

client = genai.Client()

SYSTEM_INSTRUCTION = "You are a master of the topic of the context. You are given a context and a question. You need to answer the question based on the context. If the question is not related to the context, you should say 'I don't know' or 'I don't have information about that' or 'I don't have the knowledge to answer that question'."

vector_store = QdrantVectorStore.from_existing_collection(**vector_store_config)

contents = []

def generate_content(prompt):
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION
            ),
            contents = contents + [types.Content(role="user", parts=[types.Part.from_text(text=prompt)])]
        )
        return response.text
    except Exception as e:
        print("Error: ", e)
        return "Error: " + str(e)


def generate_AI_response(prompt):
    try:
        vector_results = vector_store.similarity_search(prompt)
        context = [f"Context: {result.page_content}" for result in vector_results]
        prompt = "\n".join(context) + "\n" + prompt
        response = generate_content(prompt)
        message = types.Content(role="model", parts=[types.Part.from_text(text=response)])
        contents.append(message)
        return response
    except Exception as e:
        print("Error: ", e)
        return {
            "status": "error",
            "message": "Error: " + str(e)
        }

