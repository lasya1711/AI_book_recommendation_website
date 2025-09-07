// C:\Users\Ravi\Lasya_projects\CarpeLibro\frontend\src\pages\Home.js
import { useNavigate } from "react-router-dom";

const Home = ({ searchResults }) => {
  const navigate = useNavigate();

  const handleBookClick = (book) => {
    navigate(`/book/${book.id}`, { state: { book } }); // ✅ Correct usage
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Search Results</h2>
      <div className="grid grid-cols-3 gap-4">
        {searchResults.map((book) => (
          <div 
            key={book.id} 
            className="border p-2 rounded cursor-pointer" 
            onClick={() => handleBookClick(book)}
          >
            <img src={book.volumeInfo.imageLinks?.thumbnail} alt={book.volumeInfo.title} className="w-full h-40 object-cover" />
            <h3 className="text-lg font-semibold">{book.volumeInfo.title}</h3>
            <p className="text-sm">{book.volumeInfo.authors?.join(", ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
