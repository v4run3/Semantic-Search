import sys
import os

# Ensure we are using the venv
# This check is just for sanity, usually run_command sets the context if we call it right
# But we will run this script using the venv python executable

try:
    print("Importing sentence_transformers...")
    from sentence_transformers import SentenceTransformer
    print("Loading model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Generating embedding...")
    emb = model.encode("Hello world")
    print(f"Success! Embedding shape: {emb.shape}")
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
