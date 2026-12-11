import os
from dotenv import load_dotenv
from langchain_google_genai import GoogleGenerativeAIEmbeddings
load_dotenv()

COLLECTION_NAME = os.getenv("QDRANT_COLLECTION_NAME")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
QDRANT_URL = os.getenv("QDRANT_URL")

embeddings = GoogleGenerativeAIEmbeddings(
    model="gemini-embedding-001",
)

vector_store_config = {
    "collection_name": COLLECTION_NAME,
    "embedding": embeddings,
    "url": QDRANT_URL,
    "api_key": QDRANT_API_KEY,
    "port": 443,
    "verify": False,
    "check_compatibility": False,
}