// // frontend/src/components/Recommendations.js
import React, { useEffect, useState } from "react";

const AIRecommendations = () => {
  const [books, setRecommendations] = useState([]); // ✅ Add useState

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/recommendations");
        const data = await response.json();

        // ✅ Ensure image and category are correctly set
        const formattedBooks = data.recommended_books.map((book) => ({
          id: book.id,
          title: book.title,
          image: book.image || null, // Avoid undefined images
          category: book.category || "Unknown Category",
        }));

        setRecommendations(formattedBooks); // ✅ Set state properly
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      }
    };

    fetchRecommendations();
  }, []); // ✅ Fetch only on component mount

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold">AI-Powered Recommendations</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {books.length > 0 ? (
          books.map((book) => (
            <div key={book.id} className="border p-2 rounded shadow">
              {/* ✅ Display book image */}
              {book.image ? (
                <img
                  src={book.image}
                  alt={book.title}
                  className="w-full h-40 object-cover rounded"
                />
              ) : (
                <div className="w-full h-40 bg-gray-300 flex items-center justify-center text-sm">
                  No Image Available
                </div>
              )}
              <h3 className="text-sm mt-2 font-semibold">{book.title}</h3>
              {/* ✅ Display book category */}
              {book.category && (
                <p className="text-xs text-gray-600">{book.category}</p>
              )}
            </div>
          ))
        ) : (
          <p>No recommendations available.</p>
        )}
      </div>
    </div>
  );
};

export default AIRecommendations;


// import React, { useEffect, useState, useContext } from "react";
// import axios from "axios";
// import AuthContext from "../context/AuthContext"; // Import AuthContext

// const Recommendations = () => {
//   const { user } = useContext(AuthContext); // Get user from context
  
//   console.log("User from AuthContext:", user); // ✅ Debug

//   const userEmail = user?.email; // Extract email instead of user ID
//   console.log("User Email for recommendations:", userEmail); // ✅ Debug

//   const [books, setBooks] = useState([]);

//   useEffect(() => {
//     if (!userEmail) return; // Ensure email is available before making the request

//     axios
//       .get(`http://127.0.0.1:8000/ai/recommend/collaborative/${userEmail}`)
//       .then((response) => {
//         console.log("API Response:", response.data); // Debug API response
//         setBooks(response.data.recommended_books);
//       })
//       .catch((error) => console.error("Error fetching AI recommendations:", error));
//   }, [userEmail]); // Dependency array ensures API call is made when email changes

//   return (
//     <div className="p-4">
//       <h2 className="text-xl font-bold">AI-Powered Recommendations</h2>
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         {books.length > 0 ? (
//           books.map((book) => (
//             <div key={book.id} className="border p-2 rounded shadow">
//               <img src={book.image} alt={book.title} className="w-full h-40 object-cover" />
//               <h3 className="text-sm mt-2">{book.title}</h3>
//             </div>
//           ))
//         ) : (
//           <p>No recommendations available.</p>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Recommendations;

// import React, { useEffect, useState, useContext } from "react";
// import axios from "axios";
// import AuthContext from "../context/AuthContext"; // Import AuthContext

// const Recommendations = () => {
//   const { user } = useContext(AuthContext); // Get user from context
//   console.log("User from AuthContext:", user); // ✅ Debug full user object

//   const userId = user?.id; // Extract userId
//   console.log("User ID for recommendations:", userId);

//   const [books, setBooks] = useState([]);

//   useEffect(() => {
//     if (!userId) return; // Ensure userId is available before making the request
  

//     axios
//   .get(`http://127.0.0.1:8000/ai/recommend/collaborative/${userId}`)
//   .then((response) => {
//     console.log("API Response:", response.data); // Debug API response
//     setBooks(response.data.recommended_books);
//   })
//   .catch((error) => console.error("Error fetching AI recommendations:", error));

//   }, [userId]); // Dependency array ensures API call is made when userId changes

//   return (
//     <div className="p-4">
//       <h2 className="text-xl font-bold">AI-Powered Recommendations</h2>
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         {books.length > 0 ? (
//           books.map((book) => (
//             <div key={book.id} className="border p-2 rounded shadow">
//               <img src={book.image} alt={book.title} className="w-full h-40 object-cover" />
//               <h3 className="text-sm mt-2">{book.title}</h3>
//             </div>
//           ))
//         ) : (
//           <p>No recommendations available.</p>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Recommendations;

// import React, { useEffect, useState } from "react";
// import axios from "axios";

// const Recommendations = () => {
//   const [books, setBooks] = useState([]);

//   useEffect(() => {
//     axios
//       .get("http://127.0.0.1:8000/ai/recommend/collaborative/${id}")
//       .then((response) => setBooks(response.data))
//       .catch((error) => console.error("Error fetching AI recommendations:", error));
//   }, []);

//   return (
//     <div className="p-4">
//       <h2 className="text-xl font-bold">AI-Powered Recommendations</h2>
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         {books.length > 0 ? (
//           books.map((book) => (
//             <div key={book.id} className="border p-2 rounded shadow">
//               <img src={book.image} alt={book.title} className="w-full h-40 object-cover" />
//               <h3 className="text-sm mt-2">{book.title}</h3>
//             </div>
//           ))
//         ) : (
//           <p>No recommendations available.</p>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Recommendations;
