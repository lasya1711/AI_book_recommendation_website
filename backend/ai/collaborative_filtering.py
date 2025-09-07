# C:\Users\Ravi\Lasya_projects\CarpeLibro\backend\ai\collaborative_filtering.py

import requests
from sqlalchemy.orm import Session
import pandas as pd
import numpy as np
from surprise import Dataset, Reader, SVD
from surprise.model_selection import train_test_split
from database import get_db
from models.book import Rating, Favorite
from dotenv import load_dotenv
import os

dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
load_dotenv(dotenv_path)
GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")
GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes"

# Load user ratings & favorites
def get_user_data(db: Session):
    ratings = db.query(Rating).all()
    favorites = db.query(Favorite).all()
    data = []
    for r in ratings:
        if r.rating >= 3:  # Exclude 1★ and 2★ ratings
            data.append((r.user_id, r.book_id, r.rating))
    for f in favorites:
        data.append((f.user_id, f.book_id, 5))  # Treat favorites as max rating
    return pd.DataFrame(data, columns=["user_id", "book_id", "rating"])

# Train Collaborative Filtering Model
def train_model():
    db = next(get_db())
    df = get_user_data(db)
    if df.empty:
        print("❌ Not enough data to train the model. Returning None.")
        return None  # No data yet
    reader = Reader(rating_scale=(1, 5))
    data = Dataset.load_from_df(df, reader)
    trainset, _ = train_test_split(data, test_size=0.2)
    model = SVD()
    model.fit(trainset)
    return model

# Fetch book details from Google Books API
def fetch_book_details(book_id):
    url = f"{GOOGLE_BOOKS_API_URL}/{book_id}?key={GOOGLE_BOOKS_API_KEY}"
    response = requests.get(url)
    if response.status_code == 200:
        book_data = response.json()
        title = book_data.get("volumeInfo", {}).get("title", "Unknown Title")
        image = book_data.get("volumeInfo", {}).get("imageLinks", {}).get("thumbnail", "")
        return {"id": book_id, "title": title, "image": image}
    print(f"⚠️ Failed to fetch book details for {book_id}")
    return {"id": book_id, "title": "Unknown Title", "image": ""}

# Fetch trending books for new users
def fetch_trending_books():
    url = f"{GOOGLE_BOOKS_API_URL}?q=subject:fiction&orderBy=relevance&maxResults=5&key={GOOGLE_BOOKS_API_KEY}"
    response = requests.get(url)
    if response.status_code == 200:
        books = response.json().get("items", [])
        return [{"id": book["id"], "title": book["volumeInfo"].get("title", "Unknown"), "image": book["volumeInfo"].get("imageLinks", {}).get("thumbnail", "")} for book in books]
    return []

# Find similar books using Google API
def find_similar_books(book_id):
    url = f"{GOOGLE_BOOKS_API_URL}?q=related:{book_id}&key={GOOGLE_BOOKS_API_KEY}&maxResults=5"
    response = requests.get(url)
    if response.status_code == 200:
        books = response.json().get("items", [])
        return [{"id": book["id"], "title": book["volumeInfo"].get("title", "Unknown"), "image": book["volumeInfo"].get("imageLinks", {}).get("thumbnail", "")} for book in books]
    return []

# Get book recommendations
def recommend_books(user_id, db: Session, model):
    df = get_user_data(db)
    if user_id not in df["user_id"].unique():
        print(f"⚠️ New user detected (User ID: {user_id}). Showing popular books.")
        return fetch_trending_books()
    books = df["book_id"].unique()
    predictions = [(book, model.predict(user_id, book).est) for book in books]
    predictions = sorted(predictions, key=lambda x: x[1], reverse=True)[:5]  # Top 5
    recommended_books = []
    for book, _ in predictions:
        similar_books = find_similar_books(book)
        recommended_books.extend(similar_books)
    return recommended_books[:5]  # Return top 5 recommendations

# import requests
# from sqlalchemy.orm import Session
# import pandas as pd
# import numpy as np
# from surprise import Dataset, Reader, SVD
# from surprise.model_selection import train_test_split
# from database import get_db
# from models.book import Rating, Favorite
# from sqlalchemy import func  # ✅ Import func
# # from config import GOOGLE_BOOKS_API_KEY  # Store API key in config
# from dotenv import load_dotenv
# import os
# dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
# load_dotenv(dotenv_path)
# GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")

# GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes"

# # Load ratings & favorites from DB
# def get_user_data(db: Session):
#     ratings = db.query(Rating).all()
#     favorites = db.query(Favorite).all()

#     data = []
#     for r in ratings:
#         data.append((r.user_id, r.book_id, r.rating))
    
#     for f in favorites:
#         data.append((f.user_id, f.book_id, 5))  # Treat favorites as max rating

#     return pd.DataFrame(data, columns=["user_id", "book_id", "rating"])

# # Train model
# def train_model():
#     db = next(get_db())
#     df = get_user_data(db)
    
#     if df.empty:
#         print("❌ Not enough data to train the model. Returning None.")
#         return None  # No data yet

#     reader = Reader(rating_scale=(1, 5))
#     data = Dataset.load_from_df(df, reader)
#     trainset, testset = train_test_split(data, test_size=0.2)

#     model = SVD()
#     model.fit(trainset)

#     return model

# # Fetch book details from Google Books API
# def fetch_book_details(book_id):
#     """ Get book details and image from Google Books API """
#     url = f"{GOOGLE_BOOKS_API_URL}/{book_id}?key={GOOGLE_BOOKS_API_KEY}"
#     response = requests.get(url)
    
#     if response.status_code == 200:
#         book_data = response.json()
#         volume_info = book_data.get("volumeInfo", {})
        
#         title = volume_info.get("title", "Unknown Title")
#         image_links = volume_info.get("imageLinks", {})
#         image_url = image_links.get("thumbnail", "https://via.placeholder.com/150")  # Default image
        
#         return {"id": book_id, "title": title, "image": image_url}
    
#     print(f"⚠️ Failed to fetch book details for {book_id}")
#     return {"id": book_id, "title": "Unknown Title", "image": "https://via.placeholder.com/150"}


# # Get popular books (Fallback for new users)
# def get_popular_books(db: Session, top_n=5):
#     """ Get top N most popular books based on average rating. """
#     popular_books = (
#         db.query(Rating.book_id)
#         .group_by(Rating.book_id)
#         .order_by(func.avg(Rating.rating).desc())  # ✅ Use func.avg correctly
#         .limit(top_n)
#         .all()
#     )

#     # Fetch book details from Google Books API
#     return [fetch_book_details(book.book_id) for book in popular_books]

# # Get book recommendations for a user
# def recommend_books(user_id, db: Session, model, min_rating_threshold=3):
#     """ Recommend books for a user, filtering out low-rated books. """
#     df = get_user_data(db)

#     # If user is not in the dataset, return popular books
#     if user_id not in df["user_id"].unique():
#         print(f"⚠️ New user detected (User ID: {user_id}). Showing popular books.")
#         return get_popular_books(db)

#     # Get books the user has already rated
#     user_ratings = df[df["user_id"] == user_id]

#     # Exclude books that the user has rated poorly (below min_rating_threshold)
#     disliked_books = user_ratings[user_ratings["rating"] < min_rating_threshold]["book_id"].tolist()

#     # Get all unique books
#     books = df["book_id"].unique()

#     # Remove disliked books from recommendations
#     books_to_predict = [book for book in books if book not in disliked_books]

#     # Predict ratings for remaining books
#     predictions = [(book, model.predict(user_id, book).est) for book in books_to_predict]
#     predictions.sort(key=lambda x: x[1], reverse=True)  # Sort by predicted rating

#     # Fetch details from Google API
#     return [fetch_book_details(book) for book, _ in predictions[:5]]  # Top 5 recommendations


# # import pandas as pd
# # import numpy as np
# # from surprise import Dataset, Reader, SVD
# # from surprise.model_selection import train_test_split
# # from sqlalchemy.orm import Session
# # from database import get_db
# # from models.book import Rating, Favorite

# # # Load ratings & favorites from DB
# # def get_user_data(db: Session):
# #     ratings = db.query(Rating).all()
# #     favorites = db.query(Favorite).all()

# #     data = []
# #     for r in ratings:
# #         data.append((r.user_id, r.book_id, r.rating))
    
# #     for f in favorites:
# #         data.append((f.user_id, f.book_id, 5))  # Treat favorites as max rating

# #     df = pd.DataFrame(data, columns=["user_id", "book_id", "rating"])

# #     if df.empty:
# #         print("⚠️ No ratings or favorites found in the database!")
# #         return None  # Return None if no data

# #     return df


# # # Train model
# # def train_model():
# #     db = next(get_db())
# #     df = get_user_data(db)

# #     if df is None:  # Check for empty data
# #         print("❌ No data available for training collaborative filtering model.")
# #         return None  # Prevent model from training on empty data

# #     reader = Reader(rating_scale=(1, 5))
# #     data = Dataset.load_from_df(df, reader)
    
# #     if len(df) < 5:  # Not enough data to train
# #         print("❌ Not enough data to train the model.")
# #         return None
    
# #     trainset, testset = train_test_split(data, test_size=0.2)
    
# #     model = SVD()
# #     model.fit(trainset)
    
# #     return model


# # # Get book recommendations for a user
# # def recommend_books(user_id, db: Session, model):
# #     df = get_user_data(db)
# #     books = df["book_id"].unique()

# #     predictions = [(book, model.predict(user_id, book).est) for book in books]
# #     predictions.sort(key=lambda x: x[1], reverse=True)

# #     return [book for book, _ in predictions[:5]]  # Top 5 books
