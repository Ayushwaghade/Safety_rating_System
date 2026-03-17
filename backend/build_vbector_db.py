import os
import PyPDF2
import numpy as np
import faiss
import pickle
from sentence_transformers import SentenceTransformer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_PATH = os.path.join(BASE_DIR, 'data', 'NCRB_STATS.pdf')
DB_DIR = os.path.join(BASE_DIR, 'db')

INDEX_PATH = os.path.join(DB_DIR, 'ncrb_index.faiss')
CHUNKS_PATH = os.path.join(DB_DIR, 'ncrb_chunks.pkl')

# Create a folder to store the vector database
if not os.path.exists(DB_DIR):
    os.makedirs(DB_DIR)

def extract_and_chunk_pdf(pdf_path, chunk_size=1000, overlap=200):
    """Extracts text from PDF and splits it into overlapping chunks."""
    print("Reading PDF...")
    chunks = []
    current_chunk = ""
    
    with open(pdf_path, 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        
        for page_num in range(len(reader.pages)):
            page_text = reader.pages[page_num].extract_text()
            if not page_text:
                continue
                
            words = page_text.split()
            
            for word in words:
                current_chunk += word + " "
                if len(current_chunk) >= chunk_size:
                    chunks.append(current_chunk.strip())
                    # Keep the end of the chunk for overlap
                    current_chunk = current_chunk[-overlap:] 
                    
        if current_chunk:
            chunks.append(current_chunk.strip())
            
    print(f"Extracted {len(chunks)} chunks from the PDF.")
    return chunks

def build_vector_database():
    # --- SMART CHECK: Do not regenerate if it already exists! ---
    if os.path.exists(INDEX_PATH) and os.path.exists(CHUNKS_PATH):
        print("✅ Vector database already exists! Skipping local embedding generation.")
        return
        
    chunks = extract_and_chunk_pdf(PDF_PATH)
    
    print("Loading local embedding model (all-MiniLM-L6-v2)...")
    # This downloads a tiny ~90MB model the first time you run it, then uses it locally
    model = SentenceTransformer('all-MiniLM-L6-v2')
    
    print("Generating embeddings locally (This may take a minute depending on your CPU)...")
    # sentence-transformers natively handles batching and progress bars!
    embeddings_array = model.encode(chunks, show_progress_bar=True)
    
    # Convert to float32 for FAISS
    embeddings_array = np.array(embeddings_array).astype('float32')
    
    # Create FAISS Index (L2 Distance)
    dimension = embeddings_array.shape[1]
    index = faiss.IndexFlatL2(dimension)
    index.add(embeddings_array)
    
    # Save the FAISS index to disk
    faiss.write_index(index, INDEX_PATH)
    
    # Save the text chunks so we can retrieve the actual text later
    with open(CHUNKS_PATH, 'wb') as f:
        pickle.dump(chunks, f)
        
    print("✨ Local Vector database built and saved successfully!")

if __name__ == "__main__":
    build_vector_database()