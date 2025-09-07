# C:\Users\Ravi\Lasya_projects\CarpeLibro\backend\main.py
import sys
import os
from dotenv import load_dotenv
load_dotenv()
sys.path.append(os.path.abspath(os.path.dirname(__file__)))
# print("Loaded JWT_SECRET_KEY:", os.getenv("JWT_SECRET_KEY")) 

from fastapi import FastAPI,Request
from routes import auth, books, favorites, recommendations, comments
from database import engine, Base
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Allow all origins (you can restrict this later)
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods (GET, POST, etc.)
    allow_headers=["*"],  # Allow all headers
)

# Initialize DB
Base.metadata.create_all(bind=engine)

# Register Routes
app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(books.router, prefix="/books", tags=["Books"])
app.include_router(favorites.router, prefix="/user", tags=["User Actions"])
# app.include_router(recommendations.router, prefix="/ai", tags=["AI Recommendations"])
# app.include_router(comments.router, prefix="/comments", tags=["Comments"])

@app.get("/")
def read_root():
    return {"message": "Welcome to CarpeLibro!"}
