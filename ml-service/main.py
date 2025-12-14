from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import uvicorn
import os

app = FastAPI()

# Global model variable
model = None

@app.on_event("startup")
async def startup_event():
    global model
    print("Loading Sentence Transformer model...")
    # Load model (downloads on first run)
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Model loaded successfully!")

class EmbedRequest(BaseModel):
    text: str

@app.post("/embed")
async def generate_embedding(request: EmbedRequest):
    if not model:
        raise HTTPException(status_code=503, detail="Model not loaded yet")
    
    try:
        # Generate embedding
        # tolist() converts numpy array to python list for JSON serialization
        embedding = model.encode(request.text).tolist()
        return {"embedding": embedding}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "ok", "model_loaded": model is not None}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
