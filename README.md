# 📄 DocuChat AI — Basic RAG

Chat with your PDFs using **Retrieval-Augmented Generation**. Upload a document, embed it into a vector store, and ask questions grounded in its content.

---

## ✨ What it does

1. 📤 Upload a PDF  
2. ✂️ Chunk + embed with **Gemini**  
3. 🗄️ Store vectors in **Qdrant**  
4. 💬 Ask questions — answers come from retrieved context + Gemini

---

## 🏆 Highlights (interview-ready)

- 🧠 End-to-end **RAG pipeline** (ingest → embed → retrieve → generate)
- ⚡ **FastAPI** backend with clean `/upload`, `/chat`, `/health` APIs
- 🧩 **LangChain** for PDF loading, chunking & Qdrant integration
- 🤖 **Google Gemini** for embeddings + LLM responses
- 🎨 Modern **React + Vite** UI with drag-and-drop upload & chat UX
- 🔐 Env-based config for API keys and Qdrant credentials

---

## 🗂️ Project structure

```
Basic RAG/
├── rag-be/          # FastAPI backend
│   ├── index.py
│   ├── chat.py
│   ├── generate_embedding.py
│   └── vector_db_config.py
└── rag-fe/          # React frontend (DocuChat AI)
```

---

## ⚙️ Prerequisites

- Python 3.10+
- Node.js 18+
- Google Gemini API key
- Qdrant Cloud (or local) instance

---

## 🚀 Installation & setup

### 1️⃣ Backend (`rag-be`)

```bash
cd rag-be
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
pip install fastapi uvicorn python-multipart pypdf
```

Create a `.env` file in `rag-be`:

```env
GOOGLE_API_KEY=your_gemini_api_key
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_api_key
QDRANT_COLLECTION_NAME=your_collection_name
```

Run the API:

```bash
uvicorn index:app --reload --port 8000
```

### 2️⃣ Frontend (`rag-fe`)

```bash
cd rag-fe
npm install
npm run dev
```

Open **http://localhost:5173** 🎉

---

## 🛠️ Build (frontend)

```bash
cd rag-fe
npm run build
npm run preview
```

---

## 📡 API endpoints

| Method | Endpoint  | Description              |
|--------|-----------|--------------------------|
| POST   | `/upload` | Upload & embed a PDF     |
| POST   | `/chat`   | Ask a question (`prompt`) |
| GET    | `/health` | Health check             |

---

Made for learning GenAI 🚀
