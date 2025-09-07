// frontend/src/components/TopRatedBooks.js
import React, { useEffect, useState } from "react";
import axios from "axios";

const TopRatedBooks = () => {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/books/top-rated")
      .then((response) => setBooks(response.data))
      .catch((error) => console.error("Error fetching top-rated books:", error));
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold">Top Rated Books</h2>
      <div className="flex overflow-x-auto space-x-4">
        {books.map((book) => (
          <div key={book.id} className="border p-2 rounded shadow">
            <img src={book.image} alt={book.title} className="w-32 h-40 object-cover" />
            <h3 className="text-sm mt-2">{book.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopRatedBooks;
