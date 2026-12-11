import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

function App() {
  // Upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [docInfo, setDocInfo] = useState(null); // Stores metadata after upload

  // Chat state
  const [messages, setMessages] = useState([]);
  const [inputPrompt, setInputPrompt] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isChatLoading]);

  // Validate and set PDF file
  const handleFileSelection = (file) => {
    setUploadError("");
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Invalid file format. Please select a PDF (.pdf) file.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    handleFileSelection(droppedFile);
  };

  // Upload PDF to /upload
  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setDocInfo({
        filename: selectedFile.name,
        chunks: response.data.chunks_processed,
        message: response.data.message,
      });

      setMessages([
        {
          sender: "ai",
          text: `I've processed "${selectedFile.name}" (${response.data.chunks_processed} chunks indexed). Ask me anything about this document!`,
        },
      ]);
    } catch (err) {
      const errorDetail =
        err.response?.data?.detail || "Failed to upload and process the PDF. Check your server connection.";
      setUploadError(errorDetail);
    } finally {
      setIsUploading(false);
    }
  };

  // Send chat prompt to /chat
  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = inputPrompt.trim();
    if (!trimmed || isChatLoading) return;

    const userMsg = { sender: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt("");
    setIsChatLoading(true);

    try {
      // FastAPI `async def chat(prompt: str)` expects `prompt` as a query parameter
      const response = await axios.post(`${API_BASE_URL}/chat`, null, {
        params: { prompt: trimmed },
      });

      const aiText =
        typeof response.data === "string"
          ? response.data
          : response.data?.response || JSON.stringify(response.data);

      setMessages((prev) => [...prev, { sender: "ai", text: aiText }]);
    } catch (err) {
      const errorDetail =
        err.response?.data?.detail || "Something went wrong while fetching the AI response.";
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: `⚠️ Error: ${errorDetail}`, isError: true },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Reset to upload another PDF
  const handleReset = () => {
    setSelectedFile(null);
    setDocInfo(null);
    setMessages([]);
    setUploadError("");
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand">
          <span className="brand-icon">📄</span>
          <h1>DocuChat AI</h1>
        </div>
        {docInfo && (
          <div className="header-doc-badge">
            <span className="dot"></span>
            <span className="doc-name" title={docInfo.filename}>
              {docInfo.filename}
            </span>
            <span className="chunk-count">({docInfo.chunks} chunks)</span>
            <button className="btn-change-pdf" onClick={handleReset}>
              Upload New PDF
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="main-content">
        {!docInfo ? (
          /* STEP 1: PDF UPLOAD VIEW */
          <div className="upload-card">
            <h2>Upload your PDF</h2>
            <p className="subtitle">
              Upload a PDF document to embed its contents and start asking questions.
            </p>

            <div
              className={`drop-zone ${isDragging ? "dragging" : ""} ${
                selectedFile ? "has-file" : ""
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                accept=".pdf,application/pdf"
                ref={fileInputRef}
                onChange={(e) => handleFileSelection(e.target.files[0])}
                hidden
              />

              <div className="drop-icon">{selectedFile ? "📑" : "☁️"}</div>

              {selectedFile ? (
                <div className="selected-file-info">
                  <p className="file-name">{selectedFile.name}</p>
                  <p className="file-size">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Click to replace
                  </p>
                </div>
              ) : (
                <div className="drop-prompt">
                  <p>
                    <strong>Click to browse</strong> or drag and drop your PDF here
                  </p>
                  <span>Only .pdf files are supported</span>
                </div>
              )}
            </div>

            {uploadError && <div className="error-banner">{uploadError}</div>}

            <button
              className="btn-primary"
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
            >
              {isUploading ? (
                <span className="loader-wrap">
                  <span className="spinner"></span> Embedding Document...
                </span>
              ) : (
                "Upload & Start Chat"
              )}
            </button>
          </div>
        ) : (
          /* STEP 2: CHAT VIEW */
          <div className="chat-container">
            <div className="messages-list">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`message-row ${msg.sender === "user" ? "user" : "ai"}`}
                >
                  <div className="avatar">{msg.sender === "user" ? "You" : "AI"}</div>
                  <div className={`message-bubble ${msg.isError ? "error-bubble" : ""}`}>
                    {msg.text}
                  </div>
                </div>
              ))}

              {isChatLoading && (
                <div className="message-row ai">
                  <div className="avatar">AI</div>
                  <div className="message-bubble typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form className="chat-input-area" onSubmit={handleSendMessage}>
              <input
                type="text"
                placeholder="Ask a question about your PDF..."
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                disabled={isChatLoading}
              />
              <button
                type="submit"
                className="btn-send"
                disabled={!inputPrompt.trim() || isChatLoading}
              >
                Send ➤
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
