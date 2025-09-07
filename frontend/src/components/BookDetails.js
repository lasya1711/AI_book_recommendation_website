// frontend/src/components/BookDetails.js
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const BookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/books/${id}`)
      .then(response => setBook(response.data))
      .catch(error => console.error("Error fetching book details:", error));
  }, [id]);

  if (!book) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold">{book.title}</h2>
      <img src={book.image} alt={book.title} className="w-48 h-64 object-cover" />
      <p>{book.description}</p>
      <p><strong>Author:</strong> {book.author}</p>
      <p><strong>Ratings:</strong> {book.ratings}</p>
    </div>
  );
};

export default BookDetails;
