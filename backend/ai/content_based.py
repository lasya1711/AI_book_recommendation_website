# # C:\Users\Ravi\Lasya_projects\CarpeLibro\backend\ai\content_based.py
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from database import get_db
import os
import requests
from dotenv import load_dotenv

# Load environment variables
dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
load_dotenv(dotenv_path)
GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")

# ✅ Fix 1: Define `max_results`
MAX_RESULTS = 20  # Set a default max results value

# ✅ Fix 2: Correct function name from `fetch_similar_books()` to `get_book_data()`
def get_book_data(book_id, max_results=MAX_RESULTS):
    google_api_url = f"https://www.googleapis.com/books/v1/volumes?q=related:{book_id}&maxResults={max_results}&key={GOOGLE_BOOKS_API_KEY}"
    response = requests.get(google_api_url)

    if response.status_code != 200:
        print(f"Error fetching data: {response.status_code}")
        return []

    books = response.json().get("items", [])
    book_data = []

    for book in books:
        book_id = book["id"]
        title = book["volumeInfo"].get("title", "Unknown Title")
        description = book["volumeInfo"].get("description", "").strip()

        if description:  # Only include books with descriptions
            book_data.append({"book_id": book_id, "title": title, "description": description})

    return book_data

# ✅ Fix 3: Replace `fetch_similar_books("fiction", max_results=50)` with `get_book_data()`
def train_nlp_model():
    books = get_book_data("fiction", max_results=50)  # Fetch more books
    
    if not books:
        print("❌ Error: No books fetched. Check API request.")
        return None, None, None  # Instead of raising an error, return None

    descriptions = [book["description"] for book in books]

    if not descriptions:
        print("❌ Error: No descriptions available for TF-IDF training.")
        return None, None, None  # Avoid crashing

    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(descriptions)

    print("✅ TF-IDF model trained successfully.")
    return books, vectorizer, tfidf_matrix

# ✅ Fix 4: Use `get_book_data()` instead of `fetch_similar_books()`
def recommend_books_by_content(book_id, books, vectorizer, tfidf_matrix):
    # Find book index
    book_idx = next((i for i, book in enumerate(books) if book["book_id"] == book_id), None)

    if book_idx is None:
        # If book not in dataset, fetch new similar books
        books = get_book_data(book_id)
        descriptions = [book["description"] for book in books]

        if not descriptions:
            return []

        # Train new TF-IDF model dynamically
        vectorizer = TfidfVectorizer()
        tfidf_matrix = vectorizer.fit_transform(descriptions)
        book_idx = 0  # Use first book as reference

    cosine_sim = cosine_similarity(tfidf_matrix[book_idx], tfidf_matrix).flatten()
    similar_books = sorted(enumerate(cosine_sim), key=lambda x: x[1], reverse=True)[1:6]

    return [books[i]["book_id"] for i, _ in similar_books]


# import pandas as pd
# import numpy as np
# from sklearn.feature_extraction.text import TfidfVectorizer
# from sklearn.metrics.pairwise import cosine_similarity
# from sqlalchemy.orm import Session
# from database import get_db
# from models.book import Favorite
# import os
# from dotenv import load_dotenv
# dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
# load_dotenv(dotenv_path)
# GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")

# import requests
# def get_book_data():
#     # google_api_url = f"https://www.googleapis.com/books/v1/volumes?q=subject:fiction&maxResults=40&key={GOOGLE_BOOKS_API_KEY}"
#     google_api_url = f"https://www.googleapis.com/books/v1/volumes?q=related:{book_id}&maxResults={max_results}"
#     response = requests.get(google_api_url)
    
#     if response.status_code != 200:
#         print(f"Error fetching data: {response.status_code}")
#         return []
    
#     books = response.json().get("items", [])
#     book_data = []
    
#     for book in books:
#         book_id = book["id"]
#         title = book["volumeInfo"].get("title", "Unknown Title")
#         description = book["volumeInfo"].get("description", "").strip()
        
#         # Only include books with descriptions
#         if description:
#             book_data.append({"book_id": book_id, "title": title, "description": description})
    
#     return book_data

# # Train the model once on startup
# def train_nlp_model():
#     books = fetch_similar_books("fiction", max_results=50)  # Fetch more books
#     descriptions = [book["description"] for book in books]

#     if not descriptions:
#         raise ValueError("No descriptions available for TF-IDF training.")

#     vectorizer = TfidfVectorizer()
#     tfidf_matrix = vectorizer.fit_transform(descriptions)

#     return books, vectorizer, tfidf_matrix



# # Get content-based recommendations
# # Fast lookup for similar books
# def recommend_books_by_content(book_id, books, vectorizer, tfidf_matrix):
#     # Find book index
#     book_idx = next((i for i, book in enumerate(books) if book["book_id"] == book_id), None)
    
#     if book_idx is None:
#         # If book not in dataset, fetch new similar books
#         books = fetch_similar_books(book_id)
#         descriptions = [book["description"] for book in books]

#         if not descriptions:
#             return []

#         # Train new TF-IDF model dynamically
#         vectorizer = TfidfVectorizer()
#         tfidf_matrix = vectorizer.fit_transform(descriptions)
#         book_idx = 0  # Use first book as reference

#     cosine_sim = cosine_similarity(tfidf_matrix[book_idx], tfidf_matrix).flatten()
#     similar_books = sorted(enumerate(cosine_sim), key=lambda x: x[1], reverse=True)[1:6]

#     return [books[i]["book_id"] for i, _ in similar_books]




# # def recommend_books_by_content(book_id):
# #     books, vectorizer, tfidf_matrix = train_nlp_model()
# #     book_idx = next((i for i, book in enumerate(books) if book["book_id"] == book_id), None)
    
# #     if book_idx is None:
# #         return []

# #     cosine_sim = cosine_similarity(tfidf_matrix[book_idx], tfidf_matrix).flatten()
# #     similar_books = sorted(enumerate(cosine_sim), key=lambda x: x[1], reverse=True)[1:6]

# #     return [books[i]["book_id"] for i, _ in similar_books]
