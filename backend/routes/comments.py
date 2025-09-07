# # C:\Users\Ravi\Lasya_projects\CarpeLibro\backend\routes\comments.py
# from fastapi import APIRouter, Depends, HTTPException
# from sqlalchemy.orm import Session
# from database import get_db
# from models.book import Comment
# from ai.review_moderation import is_review_appropriate

# router = APIRouter()

# @router.post("/add")
# def add_comment(user_id: int, book_id: str, text: str, db: Session = Depends(get_db)):
#     # AI Review Moderation
#     if not is_review_appropriate(text):
#         raise HTTPException(status_code=400, detail="Your comment contains inappropriate content.")

#     new_comment = Comment(user_id=user_id, book_id=book_id, text=text)
#     db.add(new_comment)
#     db.commit()
#     db.refresh(new_comment)

#     return {"message": "Comment added successfully!"}

# @router.get("/{book_id}")
# def get_comments(book_id: str, db: Session = Depends(get_db)):
#     comments = db.query(Comment).filter(Comment.book_id == book_id).all()
#     return {"comments": [{"user_id": c.user_id, "text": c.text} for c in comments]}
