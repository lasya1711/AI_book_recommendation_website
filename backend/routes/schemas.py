from pydantic import BaseModel
from typing import Optional, List, Dict

# Favorite Schema
class FavoriteRequest(BaseModel):
    book_id: str
    title: str
    thumbnail: str

class FavoriteRemoveRequest(BaseModel):  # ✅ Correct schema for removing
    book_id: str  

class FavoriteResponse(BaseModel):
    message: str

# Rating Schema
class RatingRequestn(BaseModel):
    book_id: str

class RatingResponse(BaseModel):
    ratings: Dict[int, int]
    average_rating: float
    total_ratings: int

class RatingRequest(BaseModel):
    book_id: str
    rating: float

class RatingResponsen(BaseModel):
    message: str

# Comment Schema
class CommentRequest(BaseModel):
    book_id: str
    comment_text: str

class EditCommentRequest(BaseModel):
    comment_id: int
    comment_text: str

class CommentResponse(BaseModel):
    message: str

class FavoriteCheckResponse(BaseModel):
    is_favorite: bool

class CommentItem(BaseModel):
    username: str
    text: str

class CommentResponse(BaseModel):
    comments: List[CommentItem]

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str
