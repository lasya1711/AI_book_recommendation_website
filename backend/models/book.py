from sqlalchemy import Column, Integer, String, ForeignKey, Float, Text
from sqlalchemy.orm import relationship
from database import Base

class Favorite(Base):
    __tablename__ = "favorites"
    __table_args__ = {'extend_existing': True} 
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    book_id = Column(String, index=True)  # Google Books API ID
    title = Column(String)
    thumbnail = Column(String)  # Book cover image URL

class Rating(Base):
    __tablename__ = "ratings"
    __table_args__ = {'extend_existing': True} 
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    book_id = Column(String, index=True)
    rating = Column(Float)  # 1 to 5 stars

class Comment(Base):
    __tablename__ = "comments"
    __table_args__ = {'extend_existing': True}    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    book_id = Column(String, index=True)
    comment_text = Column(Text)
