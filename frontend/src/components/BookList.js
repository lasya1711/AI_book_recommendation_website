import { useState, useEffect } from "react";
import { fetchBooks } from "../services/api";

const BookList = () => {
    const [books, setBooks] = useState([]);

    useEffect(() => {
        fetchBooks("fiction").then((response) => setBooks(response.data.items));
    }, []);

    return (
        <div className="grid grid-cols-4 gap-4">
            {books.map((book) => (
                <div key={book.id} className="p-2 border rounded">
                    <img src={book.volumeInfo.imageLinks?.thumbnail} alt={book.volumeInfo.title} />
                    <h3>{book.volumeInfo.title}</h3>
                </div>
            ))}
        </div>
    );
};

export default BookList;
