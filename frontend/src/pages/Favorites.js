import React, { useEffect, useState } from "react";
import axios from "axios";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = () => {
    axios
      .get("http://127.0.0.1:8000/user/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        console.log("API Response:", response.data);
        setFavorites(response.data.favorites || []);
      })
      .catch((error) => console.error("Error fetching favorites", error));
  };

  const removeFavorite = (bookId) => {
    axios
      .post(
        "http://127.0.0.1:8000/user/favorites/remove",
        { book_id: bookId },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(() => {
        alert("Removed from favorites");
        setFavorites((prev) => prev.filter((book) => book.id !== bookId)); // Remove from UI
      })
      .catch((error) =>
        console.error("Error removing from favorites", error)
      );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-4">My Favorites</h2>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {favorites.map((book) => (
            <div key={book.id} className="border p-4 rounded-lg shadow-md">
              <img
                src={
                  book.thumbnail ||
                  "https://via.placeholder.com/150?text=No+Image"
                }
                alt={book.title || "No Title"}
                className="w-full h-48 object-cover rounded-md"
              />
              <h3 className="mt-2 text-lg font-semibold">
                {book.title || "Title not available"}
              </h3>
              <button
                onClick={() => removeFavorite(book.id)}
                className="mt-2 bg-red-500 text-white px-4 py-2 rounded"
              >
                Remove from Favorites
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-600 text-center">No favorites found</p>
      )}
    </div>
  );
};

export default Favorites;

// import React, { useEffect, useState } from "react";
// import axios from "axios";

// const Favorites = () => {
//   const [favorites, setFavorites] = useState([]);

//   useEffect(() => {
//     axios.get("http://127.0.0.1:8000/user/favorites", {
//       headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
//     })
//     .then(response => {
//       console.log("API Response:", response.data);
//       setFavorites(response.data.favorites || []); // Ensure it's an array
//     })
//     .catch(error => console.error("Error fetching favorites", error));
//   }, []);

//   return (
//     <div>
//       <h2>My Favorites</h2>
//       {console.log("Favorites State:", favorites)}
      
//       <ul>
//         {favorites.length > 0 ? (
//           favorites.map((book) => (
//             // <li key={book.id}>{book.title}</li>
//             <li key={book.id}>{book.title || "Title not available"}</li> // Fallback if title is null
//           ))
//         ) : (
//           <p>No favorites found</p>
//         )}
//       </ul>
//     </div>
//   );
// };

// export default Favorites;
