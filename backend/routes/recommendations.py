# C:\Users\Ravi\Lasya_projects\CarpeLibro\backend\routes\recommendations.py

import requests
from sqlalchemy.orm import Session
import pandas as pd
import numpy as np
from surprise import Dataset, Reader, SVD
from surprise.model_selection import train_test_split
from database import get_db
from models.book import Rating, Favorite
import os
from dotenv import load_dotenv

load_dotenv()
GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")
GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes"

def get_user_data(db: Session):
    ratings = db.query(Rating).all()
    favorites = db.query(Favorite).all()
    data = []
    for r in ratings:
        if r.rating >= 3:  # Exclude books rated 1★ or 2★
            data.append((r.user_id, r.book_id, r.rating))
    for f in favorites:
        data.append((f.user_id, f.book_id, 5))  # Favorites treated as max rating
    return pd.DataFrame(data, columns=["user_id", "book_id", "rating"])

def train_model():
    db = next(get_db())
    df = get_user_data(db)
    if df.empty:
        return None
    reader = Reader(rating_scale=(1, 5))
    data = Dataset.load_from_df(df, reader)
    trainset, _ = train_test_split(data, test_size=0.2)
    model = SVD()
    model.fit(trainset)
    return model

def fetch_book_details(book_id):
    url = f"{GOOGLE_BOOKS_API_URL}/{book_id}?key={GOOGLE_BOOKS_API_KEY}"
    response = requests.get(url)
    if response.status_code == 200:
        book_data = response.json()
        volume_info = book_data.get("volumeInfo", {})
        return {
            "id": book_id,
            "title": volume_info.get("title", "Unknown Title"),
            "image": volume_info.get("imageLinks", {}).get("thumbnail", ""),
            "categories": volume_info.get("categories", []),
        }
    return {"id": book_id, "title": "Unknown Title", "image": "", "categories": []}

def get_trending_books(category=None, top_n=5):
    url = f"{GOOGLE_BOOKS_API_URL}?q=subject:{category if category else 'fiction'}&orderBy=relevance&maxResults={top_n}&key={GOOGLE_BOOKS_API_KEY}"
    response = requests.get(url)
    if response.status_code == 200:
        books = response.json().get("items", [])
        return [
            {
                "id": book["id"],
                "title": book["volumeInfo"].get("title", "Unknown Title"),
                "image": book["volumeInfo"].get("imageLinks", {}).get("thumbnail", ""),
            }
            for book in books
        ]
    return []

def recommend_books(user_id, db: Session, model):
    df = get_user_data(db)
    if user_id not in df["user_id"].unique():
        return get_trending_books()
    books = df["book_id"].unique()
    predictions = [(book, model.predict(user_id, book).est) for book in books]
    predictions.sort(key=lambda x: x[1], reverse=True)
    recommended_books = [fetch_book_details(book) for book, _ in predictions[:5]]
    return recommended_books

# from fastapi import APIRouter, Depends, HTTPException
# from sqlalchemy.orm import Session
# from database import get_db
# from ai.collaborative_filtering import train_model, recommend_books,get_popular_books
# from ai.content_based import recommend_books_by_content, train_nlp_model
# from models.user import User 

# router = APIRouter()

# # Train collaborative model on startup
# collab_model = train_model()

# @router.get("/recommend/collaborative/{email}")
# def get_collaborative_recommendations(email: str, db: Session = Depends(get_db)):
#     print(f"Fetching recommendations for user: {email}")

#     # Fetch user by email
#     user = db.query(User).filter(User.email == email).first()
#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     # If model is not trained, return popular books
#     if not collab_model:
#         return {"recommended_books": get_popular_books(db)}

#     recommendations = recommend_books(user.id, db, collab_model)  # Use user.id internally
#     return {"recommended_books": recommendations}

# # Train content-based model
# books, vectorizer, tfidf_matrix = train_nlp_model()

# @router.get("/recommend/content/{book_id}")
# def get_content_recommendations(book_id: str):
#     if books is None or vectorizer is None or tfidf_matrix is None:
#         raise HTTPException(status_code=500, detail="Content-based model is not trained. Try again later.")
    
#     recommendations = recommend_books_by_content(book_id, books, vectorizer, tfidf_matrix)
#     return {"similar_books": recommendations}


# # from fastapi import APIRouter, Depends, HTTPException
# # from sqlalchemy.orm import Session
# # from database import get_db
# # from ai.collaborative_filtering import train_model, recommend_books
# # from ai.content_based import recommend_books_by_content
# # from ai.content_based import train_nlp_model

# # # Load content-based model at startup
# # books, vectorizer, tfidf_matrix = train_nlp_model()
# # router = APIRouter()

# # # Train model on startup
# # collab_model = train_model()

# # @router.get("/recommend/collaborative/{user_id}")
# # def get_collaborative_recommendations(user_id: int, db: Session = Depends(get_db)):
# #     if not collab_model:
# #         raise HTTPException(status_code=500, detail="No user data available for recommendations")
    
# #     recommendations = recommend_books(user_id, db, collab_model)
# #     return {"recommended_books": recommendations}

# # # @router.get("/recommend/content/{book_id}")
# # # def get_content_recommendations(book_id: str):
# # #     recommendations = recommend_books_by_content(book_id)
# # #     return {"similar_books": recommendations}

# # @router.get("/recommend/content/{book_id}")
# # def get_content_recommendations(book_id: str):
# #     recommendations = recommend_books_by_content(book_id, books, vectorizer, tfidf_matrix)
# #     return {"similar_books": recommendations}
