# # C:\Users\Ravi\Lasya_projects\CarpeLibro\backend\routes\favorites.py

from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import book as models
from backend.models import user as User
from routes import schemas
from routes.auth import hash_password,verify_password
import requests
import jwt
import os
from dotenv import load_dotenv

# Load environment variables
dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
load_dotenv(dotenv_path)
JWT_SECRET = os.getenv("JWT_SECRET_KEY")


GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes"
# GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")


def get_book_details_from_google(book_id: str):
    try:
        response = requests.get(f"{GOOGLE_BOOKS_API_URL}/{book_id}")
        if response.status_code == 200:
            book_data = response.json()
            title = book_data.get("volumeInfo", {}).get("title", "Unknown Title")
            thumbnail = book_data.get("volumeInfo", {}).get("imageLinks", {}).get("thumbnail", None)
            return title, thumbnail
    except Exception as e:
        print(f"Error fetching book details: {e}")
    return "Unknown Title", None


router = APIRouter()

# ✅ Helper function to get current user
def get_current_user(authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or "Bearer " not in authorization:
        raise HTTPException(status_code=401, detail="Authorization token required")
    
    token = authorization.replace("Bearer ", "")
    print(token)
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user = db.query(User.User).filter(User.User.email == payload["email"]).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ✅ Add a book to favorites
@router.post("/favorites/add", response_model=schemas.FavoriteRequest)
def add_favorite(request: schemas.FavoriteRequest, user: User.User = Depends(get_current_user), db: Session = Depends(get_db)):
    favorite = models.Favorite(user_id=user.id, book_id=request.book_id, title=request.title, thumbnail=request.thumbnail)
    db.add(favorite)
    db.commit()
    db.refresh(favorite)  # ✅ Ensure data is fetched from DB
    return favorite  # ✅ Return the actual favorite object

# @router.post("/favorites/add", response_model=schemas.FavoriteResponse)
# def add_favorite(request: schemas.FavoriteRequest, db: Session = Depends(get_db), current_user: User.User = Depends(get_current_user)):
#     favorite = models.Favorite(
#         user_id=current_user.id, 
#         book_id=request.book_id, 
#         title=request.title, 
#         thumbnail=request.thumbnail
#     )
#     db.add(favorite)
#     db.commit()
#     return {"message": "Book added to favorites"}

@router.get("/favorites/check/{book_id}", response_model=schemas.FavoriteCheckResponse)
def check_favorite(
    book_id: str,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    favorite = db.query(models.Favorite).filter_by(user_id=user.id, book_id=book_id).first()
    return {"is_favorite": bool(favorite)}

@router.post("/favorites/remove", response_model=schemas.FavoriteResponse)
def remove_favorite(
    request: schemas.FavoriteRemoveRequest,  # ✅ Expect `book_id` in request body
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    favorite = db.query(models.Favorite).filter(
        models.Favorite.user_id == user.id,
        models.Favorite.book_id == request.book_id  # ✅ Expect `book_id`, not `message`
    ).first()
    
    if not favorite:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    db.delete(favorite)
    db.commit()
    return {"message": "Favorite removed"}  # ✅ Matches FavoriteResponse

# # ✅ Remove a book from favorites
# @router.post("/favorites/remove", response_model=schemas.FavoriteResponse)
# def remove_favorite(
#     request: schemas.FavoriteResponse,
#     user: User.User = Depends(get_current_user),
#     db: Session = Depends(get_db)
# ):
#     favorite = db.query(models.Favorite).filter(
#         models.Favorite.user_id == user.id,
#         models.Favorite.book_id == request.book_id
#     ).first()
    
#     if not favorite:
#         raise HTTPException(status_code=404, detail="Favorite not found")
    
#     db.delete(favorite)
#     db.commit()
#     return {"message": "Favorite removed"}


# ✅ Add a rating

@router.post("/ratings/add", response_model=schemas.RatingResponsen)
def add_rating(
    request: schemas.RatingRequest,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_rating = db.query(models.Rating).filter(
        models.Rating.user_id == user.id,
        models.Rating.book_id == request.book_id
    ).first()
    
    if existing_rating:
        existing_rating.rating = request.rating
    else:
        new_rating = models.Rating(user_id=user.id, book_id=request.book_id, rating=request.rating)
        db.add(new_rating)
    
    db.commit()
    return {"message": "Rating submitted"}


# ✅ Edit a rating
@router.post("/ratings/edit", response_model=schemas.RatingResponsen)
def edit_rating(
    request: schemas.RatingRequest,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rating = db.query(models.Rating).filter(
        models.Rating.user_id == user.id,
        models.Rating.book_id == request.book_id
    ).first()
    
    if not rating:
        raise HTTPException(status_code=404, detail="Rating not found")
    
    rating.rating = request.rating
    db.commit()
    return {"message": "Rating updated"}


# ✅ Remove a rating
@router.post("/ratings/remove", response_model=schemas.RatingResponsen)
def remove_rating(
    request: schemas.RatingRequestn,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rating = db.query(models.Rating).filter(
        models.Rating.user_id == user.id,
        models.Rating.book_id == request.book_id
    ).first()
    
    if not rating:
        raise HTTPException(status_code=404, detail="Rating not found")
    
    db.delete(rating)
    db.commit()
    return {"message": "Rating removed"} 

@router.get("/ratings/{book_id}", response_model=schemas.RatingResponse)
def get_ratings(
    book_id: str,
    db: Session = Depends(get_db)
):
    ratings = db.query(models.Rating).filter(models.Rating.book_id == book_id).all()
    rating_counts = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    
    for rating in ratings:
        rating_counts[rating.rating] += 1

    avg_rating = sum(r.rating for r in ratings) / len(ratings) if ratings else 0

    return {
        "ratings": rating_counts,
        "average_rating": avg_rating,
        "total_ratings": len(ratings)
    }



# ✅ Add a comment
@router.post("/comments/add", response_model=schemas.CommentResponse)
def add_comment(
    request: schemas.CommentRequest,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    comment = models.Comment(user_id=user.id, book_id=request.book_id, comment_text=request.comment_text)
    db.add(comment)
    db.commit()
    db.refresh(comment)  # Ensure the new comment is refreshed in the session

    # Join Comment with User to fetch username
    comments = (
        db.query(models.Comment, User.User)
        .join(User.User, User.User.id == models.Comment.user_id)
        .filter(models.Comment.book_id == request.book_id)
        .all()
    )

    return {
        "comments": [{"username": u.name, "text": c.comment_text} for c, u in comments]
    }

@router.post("/comments/edit", response_model=schemas.CommentResponse)
def edit_comment(
    request: schemas.EditCommentRequest,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    comment = db.query(models.Comment).filter(
        models.Comment.user_id == user.id,
        models.Comment.id == request.comment_id
    ).first()
    
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    comment.comment_text = request.comment_text
    db.commit()
    return {"message": "Comment updated"}


# ✅ Remove a comment
@router.post("/comments/remove", response_model=schemas.CommentResponse)
def remove_comment(
    request: schemas.EditCommentRequest,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    comment = db.query(models.Comment).filter(
        models.Comment.user_id == user.id,
        models.Comment.id == request.comment_id
    ).first()
    
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    db.delete(comment)
    db.commit()
    return {"message": "Comment removed"}

@router.get("/comments/{book_id}", response_model=schemas.CommentResponse)
def get_comments(book_id: str, db: Session = Depends(get_db)):
    # Join Comment with User to get the username
    comments = (
        db.query(models.Comment, User.User)
        .join(User.User, User.User.id == models.Comment.user_id)
        .filter(models.Comment.book_id == book_id)
        .all()
    )

    # Extract username from the joined data
    comment_list = [{"username": u.name, "text": c.comment_text} for c, u in comments]

    return {"comments": comment_list}

@router.post("/change-password")
def change_password(
    request: schemas.ChangePasswordRequest,
    user: User.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_user = db.query(User.User).filter(User.User.id == user.id).first()

    # Verify old password
    if not verify_password(request.old_password, db_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect password")

    # Hash the new password and update it
    db_user.hashed_password = hash_password(request.new_password)
    db.commit()
    return {"message": "Password changed successfully"}


# @router.get("/favorites")
# def get_favorites(user: User.User = Depends(get_current_user), db: Session = Depends(get_db)):
#     favorites = (
#         db.query(models.Favorite.book_id, models.Book.title)  # Join Favorite with Book
#         .join(models.Book, models.Favorite.book_id == models.Book.id)
#         .filter(models.Favorite.user_id == user.id)
#         .all()
#     )

#     return {"favorites": [{"id": f.book_id, "title": f.title} for f in favorites]}

@router.get("/favorites")
def get_favorites(user: User.User = Depends(get_current_user), db: Session = Depends(get_db)):
    favorites = db.query(models.Favorite).filter(models.Favorite.user_id == user.id).all()
    return {"favorites": [{"id": f.book_id, "title": f.title, "thumbnail": f.thumbnail} for f in favorites]}

# @router.get("/ratings")
# def get_ratings(user: User.User = Depends(get_current_user), db: Session = Depends(get_db)):
#     ratings = db.query(models.Rating).filter(models.Rating.user_id == user.id).all()
#     return {"ratings": [{"book_id": r.book_id, "book_title": r.book.title, "rating": r.rating} for r in ratings]}

@router.get("/comments")
def get_comments(user: User.User = Depends(get_current_user), db: Session = Depends(get_db)):
    comments = db.query(models.Comment).filter(models.Comment.user_id == user.id).all()
    return {"comments": [{"book_id": c.book_id, "book_title": c.book.title, "text": c.comment_text} for c in comments]}

@router.get("/ratings")
def get_ratings(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ratings = (
        db.query(models.Rating)
        .filter(models.Rating.user_id == user.id)
        .all()
    )

    result = []
    for r in ratings:
        book_id = r.book_id
        book_title, thumbnail = get_book_details_from_google(book_id)

        result.append({
            "book_id": book_id,
            "book_title": book_title,
            "thumbnail": thumbnail,
            "rating": r.rating,
        })

    return {"ratings": result}
