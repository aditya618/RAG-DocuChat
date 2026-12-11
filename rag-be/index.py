from fastapi import FastAPI, File, UploadFile
from generate_embedding import generate_embedding
from chat import generate_AI_response
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload")
async def upload_documents(file: UploadFile = File(...)):
    response = generate_embedding(file)
    return response

@app.post("/chat")
async def chat(prompt: str):
    response = generate_AI_response(prompt)
    return response

@app.get("/health")
async def health_check():
    return {"message": "API is running"}