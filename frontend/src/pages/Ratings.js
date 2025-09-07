import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext";

const Ratings = () => {
  const { user } = useContext(AuthContext);
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/user/ratings", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => setRatings(response.data.ratings))
      .catch((error) => console.error("Error fetching ratings", error));
  }, []);

  // Function to remove a rating
  const removeRating = (bookId) => {
    axios
      .post(`http://127.0.0.1:8000/user/ratings/remove`,  // ✅ Change DELETE to POST
        { book_id: bookId },  // ✅ Send bookId in the request body
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      )
      .then(() => {
        setRatings((prevRatings) => prevRatings.filter((r) => r.book_id !== bookId));
      })
      .catch((error) => console.error("Error removing rating", error));
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">My Ratings</h2>
      {ratings.length === 0 ? (
        <p>No ratings found.</p>
      ) : (
        <ul className="space-y-4">
          {ratings.map((rating) => (
            <li key={rating.book_id} className="flex items-center border-b pb-4">
              {/* Thumbnail */}
              {rating.thumbnail && (
                <img
                  src={rating.thumbnail}
                  alt={rating.book_title}
                  className="w-16 h-24 object-cover rounded-md mr-4"
                />
              )}
              {/* Book Details */}
              <div className="flex-1">
                <strong className="block">{rating.book_title || "Title not available"}</strong>
                <span className="text-gray-600">Rating: {rating.rating} ⭐</span>
              </div>
              {/* Remove Button */}
              <button
                onClick={() => removeRating(rating.book_id)}
                className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Ratings;

// import React, { useEffect, useState, useContext } from "react";
// import axios from "axios";
// import AuthContext from "../context/AuthContext";

// const Ratings = () => {
//   const { user } = useContext(AuthContext);
//   const [ratings, setRatings] = useState([]);

//   useEffect(() => {
//     axios.get("http://127.0.0.1:8000/user/ratings", {
//       headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
//     })
//     .then(response => setRatings(response.data.ratings))
//     .catch(error => console.error("Error fetching ratings", error));
//   }, []);

//   return (
//     <div className="p-6 max-w-lg mx-auto">
//       <h2 className="text-xl font-bold mb-4">My Ratings</h2>
//       <ul>
//         {ratings.map((rating) => (
//           <li key={rating.book_id} className="p-2 border-b">
//             <strong>{rating.book_title}</strong>: {rating.rating} ⭐
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// };

// export default Ratings;
