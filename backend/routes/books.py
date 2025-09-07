# C:\Users\Ravi\Lasya_projects\CarpeLibro\backend\routes\books.py
import requests
from fastapi import APIRouter, HTTPException

import os
from dotenv import load_dotenv
dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
load_dotenv(dotenv_path)
router = APIRouter()
GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")
GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes/"
# print("Loaded GOOGLE_BOOKS_API_KEY:", os.getenv("GOOGLE_BOOKS_API_KEY")) 

# @router.get("/search")
# def search_books(query: str):
#     url = f"{GOOGLE_BOOKS_API_URL}?q={query}&key={GOOGLE_BOOKS_API_KEY}"
#     response = requests.get(url)
#     return response.json()
@router.get("/search")
def search_books(query: str):
    url = f"{GOOGLE_BOOKS_API_URL}?q={query}&key={GOOGLE_BOOKS_API_KEY}"
    response = requests.get(url)
    data = response.json()  # ✅ Get JSON response

    # print("API Response:", data)  # ✅ Debugging output

    books = data.get("items", [])
    if not books:
        return []

    formatted_books = [
        {
            "id": book["id"],
            "title": book["volumeInfo"].get("title", "No Title"),
            "image": book["volumeInfo"].get("imageLinks", {}).get("thumbnail", ""),
        }
        for book in books
    ]
    return formatted_books


@router.get("/latest")
def get_latest_books():
    url = f"{GOOGLE_BOOKS_API_URL}?q=subject:fiction&orderBy=newest&maxResults=10&key={GOOGLE_BOOKS_API_KEY}"
    response = requests.get(url)
    data = response.json()
    # print("Google Books API Response:", data)  # ✅ Debugging output
    books = data.get("items", [])  # ✅ Ensure books is an empty list if no items
    if not books:
        return []  
    formatted_books = [
        {
            "id": book["id"],
                "title": book["volumeInfo"].get("title", "No Title"),
                "image": book["volumeInfo"].get("imageLinks", {}).get("thumbnail", ""),
            # "id": book["id"],
            # "title": book["volumeInfo"].get("title", "Unknown Title"),
            # "authors": book["volumeInfo"].get("authors", ["Unknown Author"]),
            # "publishedDate": book["volumeInfo"].get("publishedDate", "Unknown Date"),
            # "description": book["volumeInfo"].get("description", "No description available."),
            # "thumbnail": book["volumeInfo"].get("imageLinks", {}).get("thumbnail", ""),
            # "infoLink": book["volumeInfo"].get("infoLink", ""),
        }
        for book in books
    ]
    return formatted_books  


@router.get("/top-rated")
def get_top_rated_books():
    try:
        url = f"{GOOGLE_BOOKS_API_URL}?q=best+books&orderBy=relevance&maxResults=10&key={GOOGLE_BOOKS_API_KEY}"
        response = requests.get(url)
        data = response.json()

        if "items" not in data:
            raise HTTPException(status_code=404, detail="No books found")

        books = [
            {
                "id": item["id"],
                "title": item["volumeInfo"].get("title", "No Title"),
                "image": item["volumeInfo"].get("imageLinks", {}).get("thumbnail", "")
                # "rating": item["volumeInfo"].get("averageRating", "N/A"),
            }
            for item in data["items"]
        ]

        return books
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.get("/{book_id}")  
async def get_book_details(book_id: str):
    # print(f"Fetching book details for: {book_id}")  # Debugging log
    url = f"{GOOGLE_BOOKS_API_URL}{book_id}?key={GOOGLE_BOOKS_API_KEY}"
    # print(f"Request URL: {url}")  # Debugging log
    response = requests.get(url)
    # print(f"Response Status: {response.status_code}")  # Debugging log
    # print(f"Response Data: {response.text}")  # Debugging log
    if response.status_code != 200:
        raise HTTPException(status_code=404, detail="Book not found")
    return response.json()
