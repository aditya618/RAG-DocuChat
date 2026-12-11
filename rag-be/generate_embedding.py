from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_qdrant import QdrantVectorStore
from fastapi import File, UploadFile, HTTPException
from pathlib import Path
from vector_db_config import vector_store_config
from dotenv import load_dotenv
import shutil

load_dotenv()

def save_uploaded_file(file: UploadFile = File(...)):
    pdf_path = Path(__file__).parent / Path(file.filename).name
    try:
        with pdf_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
    finally:
        file.file.close()
    return pdf_path


def validate_file(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    return file


def generate_embedding(file: UploadFile = File(...)):
    # 1. Validate that the uploaded file is a PDF
    file = validate_file(file)

    # 2. Save the uploaded file to the local directory
    pdf_path = save_uploaded_file(file)

    # 3. Load the PDF, split into chunks, and feed to Qdrant
    try:
        # PyPDFLoader expects a string path
        loader = PyPDFLoader(str(pdf_path))
        documents = loader.load()

        # Increased chunk_size from 10 to 1000 so sentences aren't split mid-word
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000, 
            chunk_overlap=200
        )
        chunks = text_splitter.split_documents(documents)

        vector_store = QdrantVectorStore.from_documents(
            documents=chunks,
            force_recreate=True,
            **vector_store_config
        )

        return {
            "status": "success",
            "message": f"Successfully embedded '{file.filename}' into Qdrant.",
            "chunks_processed": len(chunks),
            "saved_path": str(pdf_path)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Embedding failed: {str(e)}")
