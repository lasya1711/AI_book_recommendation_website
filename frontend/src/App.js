// // // frontend/src/App.js
import React, { useEffect, useState, useContext } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate } from "react-router-dom";
import AuthContext, { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import Recommendations from "./components/Recommendations";
import LatestBooks from "./components/LatestBooks";
import TopRatedBooks from "./components/TopRatedBooks";
import BookDetails from "./pages/BookDetails";
import Authentication from "./components/Authentication";
import ChangePassword from "./pages/ChangePassword";
import Favorites from "./pages/Favorites";
import Ratings from "./pages/Ratings";
import Comments from "./pages/Comments";
import axios from "axios";

const ProtectedRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};
// const ProtectedRoute = ({ children }) => {
//   const { user } = useContext(AuthContext);

//   if (user === undefined) {
//     return <div>Loading...</div>; // Show loading state if user is still being retrieved
//   }

//   return user ? children : <Navigate to="/login" />;
// };


function App() {
  const { user } = useContext(AuthContext); // ✅ Fetch user from context
  console.log("User in App:", user); // ✅ Debug log

  const [searchResults, setSearchResults] = useState([]);
  const [latestBooks, setLatestBooks] = useState([]);
  const [topRatedBooks, setTopRatedBooks] = useState([]);


  const handleSearch = async (query) => {
    if (!query) return;

    try {
      const response = await axios.get(`http://127.0.0.1:8000/books/search`, { params: { query } });
      setSearchResults(response.data || []);
    } catch (error) {
      console.error("Error fetching books:", error);
      setSearchResults([]);
    }
  };

  return (
    // <AuthProvider>
      <Router>
        <Header setSearchResults={setSearchResults} />
        <Routes>
          <Route
            path="/"
            element={
              <>
                <SearchBar onSearch={handleSearch} />
                {searchResults.length > 0 ? (
                  <div className="p-4">
                    <h2 className="text-xl font-bold">Search Results</h2>
                    <div className="grid grid-cols-3 gap-4">
                      {searchResults.map((book) => (
                        <BookItem key={book.id} book={book} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <Recommendations userId={user?.id} />
                    <LatestBooks books={latestBooks} />
                    <TopRatedBooks books={topRatedBooks} />
                  </>
                )}
              </>
            }
          />
          <Route path="/book/:id" element={<BookDetails />} />
          <Route path="/login" element={<Authentication type="login" />} />
          <Route path="/register" element={<Authentication type="register" />} />
          <Route path="/dashboard" element={<ProtectedRoute><h2>Welcome to Dashboard</h2></ProtectedRoute>} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/ratings" element={<Ratings />} />
          <Route path="/comments" element={<Comments />} />
        </Routes>
      </Router>
    // </AuthProvider>
  );
}

const BookItem = ({ book }) => {
  const navigate = useNavigate();
  const handleBookClick = () => {
    navigate(`/book/${book.id}`, { state: { book } });
  };

  return (
    <div className="border p-2 rounded cursor-pointer" onClick={handleBookClick}>
      <img
        src={book.image || "https://via.placeholder.com/150"}
        alt={book.title}
        className="w-full h-40 object-cover"
      />
      <h3 className="text-lg font-semibold">{book.title}</h3>
    </div>
  );
};

export default App;