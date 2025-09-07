// // C:\Users\Ravi\Lasya_projects\CarpeLibro\frontend\src\pages\BookDetails.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const BookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchBookData();
  }, [id]);

  const fetchBookData = () => {
    axios.get(`http://127.0.0.1:8000/books/${id}`)
      .then(res => setBook(res.data))
      .catch(err => console.error("Book details error:", err));

    axios.get(`http://127.0.0.1:8000/user/comments/${id}`)
      .then(res => setComments(res.data.comments))
      .catch(err => console.error("Comments error:", err));

    axios.get(`http://127.0.0.1:8000/ai/recommend/content/${id}`)
      .then(res => setSimilarBooks(res.data.similar_books || []))
      .catch(err => console.error("Similar books error:", err));

    axios.get(`http://127.0.0.1:8000/user/ratings/${id}`)
      .then(res => {
        setRatings(res.data.ratings);
        setAverageRating(res.data.average_rating);
        setTotalRatings(res.data.total_ratings);
      })
      .catch(err => console.error("Ratings error:", err));

    // Fetch favorite status
    axios.get(`http://127.0.0.1:8000/user/favorites/check/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setIsFavorite(res.data.is_favorite))
      .catch(err => console.error("Favorite check error:", err));
  };

  const ratingData = [
    { name: "5 ★", value: ratings[5] || 0 },
    { name: "4 ★", value: ratings[4] || 0 },
    { name: "3 ★", value: ratings[3] || 0 },
    { name: "2 ★", value: ratings[2] || 0 },
    { name: "1 ★", value: ratings[1] || 0 },
  ];
  
  const toggleFavorite = () => {
    if (!book) {
      console.error("Book data not loaded yet.");
      return;
    }
  
    const title = book.volumeInfo?.title || "Unknown Title";
    const thumbnail = book.volumeInfo?.imageLinks?.thumbnail || "";
  
    const url = isFavorite
      ? "http://127.0.0.1:8000/user/favorites/remove"
      : "http://127.0.0.1:8000/user/favorites/add";
  
    // Prepare the request body
    const requestData = isFavorite
      ? { book_id: id } // ✅ Only book_id for remove
      : { 
          book_id: id, 
          title,         // ✅ Include title when adding
          thumbnail      // ✅ Include thumbnail when adding
        };
  
    axios.post(url, requestData, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        setIsFavorite(!isFavorite);
        alert(isFavorite ? "Removed from favorites" : "Added to favorites");
      })
      .catch(err => console.error("Favorite error:", err.response?.data || err));
  };
  
  
  // const toggleFavorite = () => {
  //   const url = isFavorite
  //     ? `http://127.0.0.1:8000/user/favorites/remove`
  //     : `http://127.0.0.1:8000/user/favorites/add`;

  //   axios.post(url, { book_id: id }, { headers: { Authorization: `Bearer ${token}` } })
  //     .then(() => {
  //       setIsFavorite(!isFavorite);
  //       alert(isFavorite ? "Removed from favorites" : "Added to favorites");
  //     })
  //     .catch(err => console.error("Favorite error:", err.response?.data || err));
  // };

  const submitRating = () => {
    axios.post(`http://127.0.0.1:8000/user/ratings/add`,
      { book_id: id, rating },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(() => {
      alert("Rating submitted!");
      fetchBookData(); // Refresh data after rating
    })
    .catch(err => console.error("Rating error:", err));
  };

  const submitComment = () => {
    axios.post(`http://127.0.0.1:8000/user/comments/add`,
      { book_id: id, comment_text: comment },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(() => {
      setComment("");
      fetchBookData(); // Refresh comments after submission
    })
    .catch(err => console.error("Comment error:", err));
  };

  if (!book) return <p>Loading...</p>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">{book.volumeInfo.title}</h1>
      <div className="flex gap-4">
        <img src={book.volumeInfo.imageLinks?.thumbnail || "https://via.placeholder.com/150"} 
             alt={book.volumeInfo.title} 
             className="w-48 h-64 object-cover rounded-lg" />
        <div>
          <h2 className="text-xl font-semibold">Author: {book.volumeInfo.authors?.join(", ")}</h2>
          <p className="text-gray-700 mt-2">{book.volumeInfo.description.replace(/<[^>]*>/g, "")}</p>
          <p className="mt-2 font-semibold">⭐ {averageRating.toFixed(1) || "Not Rated"} out of 5</p>
          <p className="text-gray-600">{totalRatings} customer ratings</p>

          <button onClick={toggleFavorite} className="bg-blue-500 text-white px-4 py-2 rounded mt-2">
            {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          </button>

          <div className="mt-4">
            <h3 className="text-lg font-semibold">Rate this book:</h3>
            <input 
              type="number" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} 
              className="border p-2" />
            <button onClick={submitRating} className="ml-2 bg-green-500 text-white px-4 py-2 rounded">
              Submit
            </button>
          </div>
        </div>
      </div>

      {/* Ratings Bar Chart */}
      <div className="mt-6">
        <h2 className="text-xl font-semibold">Customer Reviews</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart layout="vertical" data={ratingData}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={80} />
            <Tooltip />
            <Bar dataKey="value" fill="#FFA500" barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Comments Section */}
      <div className="mt-6">
        <h2 className="text-xl font-semibold">Comments</h2>
        <textarea 
          value={comment} onChange={(e) => setComment(e.target.value)}
          className="w-full border p-2 mt-2" 
          placeholder="Write your review..." />
        <button onClick={submitComment} className="mt-2 bg-purple-500 text-white px-4 py-2 rounded">
          Submit Comment
        </button>

        <div className="mt-4">
          {comments.map((c, index) => (
            <p key={index} className="border-b py-2">
              <strong>{c.username}:</strong> {c.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BookDetails;



// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useParams } from "react-router-dom";
// import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// const BookDetails = () => {
//   const { id } = useParams();
//   const [book, setBook] = useState(null);
//   const [isFavorite, setIsFavorite] = useState(false);
//   const [rating, setRating] = useState(0);
//   const [comment, setComment] = useState("");
//   const [comments, setComments] = useState([]);
//   const [similarBooks, setSimilarBooks] = useState([]);
//   const [ratings, setRatings] = useState([]);
//   const [averageRating, setAverageRating] = useState(0);
//   const [totalRatings, setTotalRatings] = useState(0);
//   const token = localStorage.getItem("token");

//   useEffect(() => {
//     axios.get(`http://127.0.0.1:8000/books/${id}`)
//       .then(res => setBook(res.data))
//       .catch(err => console.error("Book details error:", err));

//     axios.get(`http://127.0.0.1:8000/comments/${id}`)
//       .then(res => setComments(res.data.comments))
//       .catch(err => console.error("Comments error:", err));

//     axios.get(`http://127.0.0.1:8000/ai/recommend/content/${id}`)
//       .then(res => setSimilarBooks(res.data.similar_books || []))
//       .catch(err => console.error("Similar books error:", err));

//     axios.get(`http://127.0.0.1:8000/ratings/${id}`)
//       .then(res => {
//         setRatings(res.data.ratings);
//         setAverageRating(res.data.average_rating);
//         setTotalRatings(res.data.total_ratings);
//       })
//       .catch(err => console.error("Ratings error:", err));
//   }, [id]);

//   const ratingData = [
//     { name: "5 ★", value: ratings[5] || 0 },
//     { name: "4 ★", value: ratings[4] || 0 },
//     { name: "3 ★", value: ratings[3] || 0 },
//     { name: "2 ★", value: ratings[2] || 0 },
//     { name: "1 ★", value: ratings[1] || 0 },
//   ];

//   const toggleFavorite = () => {
//     const url = isFavorite
//       ? `http://127.0.0.1:8000/user/favorites/remove`
//       : `http://127.0.0.1:8000/user/favorites/add`;

//     axios.post(url, { book_id: id }, { headers: { Authorization: `Bearer ${token}` } })
//       .then(() => setIsFavorite(!isFavorite))
//       .catch(err => console.error("Favorite error:", err.response?.data || err));
//   };

//   const submitRating = () => {
//     axios.post(`http://127.0.0.1:8000/user/ratings/add`,
//       { book_id: id, rating },
//       { headers: { Authorization: `Bearer ${token}` } }
//     )
//     .then(() => alert("Rating submitted!"))
//     .catch(err => console.error("Rating error:", err));
//   };

//   const submitComment = () => {
//     axios.post(`http://127.0.0.1:8000/user/comments/add`,
//       { book_id: id, comment_text: comment },
//       { headers: { Authorization: `Bearer ${token}` } }
//     )
//     .then(() => {
//       setComments([...comments, { text: comment }]);
//       setComment("");
//     })
//     .catch(err => console.error("Comment error:", err));
//   };

//   if (!book) return <p>Loading...</p>;

//   return (
//     <div className="p-6 max-w-4xl mx-auto">
//       <h1 className="text-3xl font-bold mb-4">{book.volumeInfo.title}</h1>
//       <div className="flex gap-4">
//         <img src={book.volumeInfo.imageLinks?.thumbnail || "https://via.placeholder.com/150"} 
//              alt={book.volumeInfo.title} 
//              className="w-48 h-64 object-cover rounded-lg" />
//         <div>
//           <h2 className="text-xl font-semibold">Author: {book.volumeInfo.authors?.join(", ")}</h2>
//           <p className="text-gray-700 mt-2">{book.volumeInfo.description.replace(/<[^>]*>/g, "")}</p>
//           <p className="mt-2 font-semibold">⭐ {averageRating.toFixed(1) || "Not Rated"} out of 5</p>
//           <p className="text-gray-600">{totalRatings} customer ratings</p>

//           <button onClick={toggleFavorite} className="bg-blue-500 text-white px-4 py-2 rounded mt-2">
//             {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
//           </button>

//           <div className="mt-4">
//             <h3 className="text-lg font-semibold">Rate this book:</h3>
//             <input 
//               type="number" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} 
//               className="border p-2" />
//             <button onClick={submitRating} className="ml-2 bg-green-500 text-white px-4 py-2 rounded">
//               Submit
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Ratings Bar Chart */}
//       <div className="mt-6">
//         <h2 className="text-xl font-semibold">Customer Reviews</h2>
//         <ResponsiveContainer width="100%" height={200}>
//           <BarChart layout="vertical" data={ratingData}>
//             <XAxis type="number" hide />
//             <YAxis type="category" dataKey="name" width={80} />
//             <Tooltip />
//             <Bar dataKey="value" fill="#FFA500" barSize={20} />
//           </BarChart>
//         </ResponsiveContainer>
//       </div>

//       {/* Comments Section */}
//       <div className="mt-6">
//         <h2 className="text-xl font-semibold">Comments</h2>
//         <textarea 
//           value={comment} onChange={(e) => setComment(e.target.value)}
//           className="w-full border p-2 mt-2" 
//           placeholder="Write your review..." />
//         <button onClick={submitComment} className="mt-2 bg-purple-500 text-white px-4 py-2 rounded">
//           Submit Comment
//         </button>

//         <div className="mt-4">
//           {comments.map((c, index) => (
//             <p key={index} className="border-b py-2">{c.text}</p>
//           ))}
//         </div>
//       </div>

//       {/* Similar Books Section */}
//       <div className="mt-6">
//         <h2 className="text-xl font-semibold">Similar Books</h2>
//         <div className="flex gap-4 overflow-x-auto">
//           {similarBooks.map((book) => (
//             <div key={book.id} className="w-40">
//               <img src={book.image} alt={book.title} className="w-full h-48 object-cover rounded-lg" />
//               <h3 className="text-sm mt-2">{book.title}</h3>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default BookDetails;



// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useParams } from "react-router-dom";

// const BookDetails = () => {
//   const { id } = useParams();
//   const [book, setBook] = useState(null);
//   const [isFavorite, setIsFavorite] = useState(false);
//   const [rating, setRating] = useState(0);
//   const [comment, setComment] = useState("");
//   const [comments, setComments] = useState([]);
//   const [similarBooks, setSimilarBooks] = useState([]);
//   const token = localStorage.getItem("token"); // Get user token

//   useEffect(() => {
//     axios.get(`http://127.0.0.1:8000/books/${id}`)
//       .then(res => setBook(res.data))
//       .catch(err => console.error("Book details error:", err));
  
//     axios.get(`http://127.0.0.1:8000/comments/${id}`)
//       .then(res => setComments(res.data.comments))
//       .catch(err => console.error("Comments error:", err));
  
//     axios.get(`http://127.0.0.1:8000/ai/recommend/content/${id}`)
//       .then(res => setSimilarBooks(res.data.similar_books || []))
//       .catch(err => console.error("Similar books error:", err));
//   }, [id]);
  
//   const toggleFavorite = () => {
//     const url = isFavorite
//       ? `http://127.0.0.1:8000/user/favorites/remove`
//       : `http://127.0.0.1:8000/user/favorites/add`;
  
//     axios.post(url, { book_id: id }, { headers: { Authorization: `Bearer ${token}` } })
//       .then(() => setIsFavorite(!isFavorite))
//       .catch(err => console.error("Favorite error:", err.response?.data || err));
//   };

//   const submitRating = () => {
//     axios.post(`http://127.0.0.1:8000/user/ratings/add`,
//       { book_id: id, rating },
//       { headers: { Authorization: `Bearer ${token}` } }
//     )
//     .then(() => alert("Rating submitted!"))
//     .catch(err => console.error("Rating error:", err));
//   };

//   const submitComment = () => {
//     axios.post(`http://127.0.0.1:8000/user/comments/add`,
//       { book_id: id, comment_text: comment },
//       { headers: { Authorization: `Bearer ${token}` } }
//     )
//     .then(() => {
//       setComments([...comments, { text: comment }]);
//       setComment("");
//     })
//     .catch(err => console.error("Comment error:", err));
//   };

//   if (!book) return <p>Loading...</p>;

//   return (
//     <div className="p-6 max-w-4xl mx-auto">
//       <h1 className="text-3xl font-bold mb-4">{book.volumeInfo.title}</h1>
//       <div className="flex gap-4">
//         <img src={book.volumeInfo.imageLinks?.thumbnail || "https://via.placeholder.com/150"} 
//              alt={book.volumeInfo.title} 
//              className="w-48 h-64 object-cover rounded-lg" />
//         <div>
//           <h2 className="text-xl font-semibold">Author: {book.volumeInfo.authors?.join(", ")}</h2>
//           <p className="text-gray-700 mt-2">{book.volumeInfo.description.replace(/<[^>]*>/g, "")}</p>
//           <p className="mt-2 font-semibold">⭐ {book.volumeInfo.averageRating || "Not Rated"}</p>

//           <button onClick={toggleFavorite} className="bg-blue-500 text-white px-4 py-2 rounded mt-2">
//             {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
//           </button>

//           <div className="mt-4">
//             <h3 className="text-lg font-semibold">Rate this book:</h3>
//             <input 
//               type="number" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} 
//               className="border p-2" />
//             <button onClick={submitRating} className="ml-2 bg-green-500 text-white px-4 py-2 rounded">
//               Submit
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="mt-6">
//         <h2 className="text-xl font-semibold">Comments</h2>
//         <textarea 
//           value={comment} onChange={(e) => setComment(e.target.value)}
//           className="w-full border p-2 mt-2" 
//           placeholder="Write your review..." />
//         <button onClick={submitComment} className="mt-2 bg-purple-500 text-white px-4 py-2 rounded">
//           Submit Comment
//         </button>

//         <div className="mt-4">
//           {comments.map((c, index) => (
//             <p key={index} className="border-b py-2">{c.text}</p>
//           ))}
//         </div>
//       </div>

//       <div className="mt-6">
//         <h2 className="text-xl font-semibold">Similar Books</h2>
//         <div className="flex gap-4 overflow-x-auto">
//           {similarBooks.map((book) => (
//             <div key={book.id} className="w-40">
//               <img src={book.image} alt={book.title} className="w-full h-48 object-cover rounded-lg" />
//               <h3 className="text-sm mt-2">{book.title}</h3>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default BookDetails;


// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useParams } from "react-router-dom";

// const BookDetails = () => {
//   const { id } = useParams();
//   const [book, setBook] = useState(null);
//   const [isFavorite, setIsFavorite] = useState(false);
//   const [rating, setRating] = useState(0);
//   const [comment, setComment] = useState("");
//   const [comments, setComments] = useState([]);
//   const [similarBooks, setSimilarBooks] = useState([]);
//   const token = localStorage.getItem("token"); // Get user token

//   // Fetch book details
//   useEffect(() => {
//     axios.get(`http://127.0.0.1:8000/books/${id}`)
//       .then(res => {
//         setBook(res.data);
//       })
//       .catch(err => console.error("Book details error:", err));
  
//     axios.get(`http://127.0.0.1:8000/comments/${id}`)
//       .then(res => setComments(res.data.comments))
//       .catch(err => console.error("Comments error:", err));
  
//     axios.get(`http://127.0.0.1:8000/ai/recommend/content/${id}`)
//       .then(res => {
//         console.log("Similar Books API Response:", res.data); // ✅ Debugging
//         setSimilarBooks(res.data.similar_books || []);
//       })
//       .catch(err => console.error("Similar books error:", err));
//   }, [id]);
  
//   // useEffect(() => {
//   //   axios.get(`http://127.0.0.1:8000/books/${id}`)
//   //     .then(res => setBook(res.data))
//   //     .catch(err => console.error(err));

//   //   axios.get(`http://127.0.0.1:8000/comments/${id}`)
//   //     .then(res => setComments(res.data.comments));

//   //   axios.get(`http://127.0.0.1:8000/ai/recommend/content/${id}`)
//   //     .then(res => setSimilarBooks(res.data.similar_books));
//   // }, [id]);

//   // Add/Remove from favorites
//   const toggleFavorite = () => {
//     const url = isFavorite
//       ? `http://127.0.0.1:8000/user/favorites/remove`
//       : `http://127.0.0.1:8000/user/favorites/add`;
  
//       axios.post(
//         url,
//         {
//           book_id: id,
//           title: book?.volumeInfo?.title,
//           thumbnail: book?.volumeInfo?.imageLinks?.thumbnail,
//           token: token  // ✅ Ensure token is sent in body
//         },
//         { headers: { Authorization: `Bearer ${token}` } } // ✅ Ensure correct Authorization header
//       )
//         .then(() => setIsFavorite(!isFavorite))
//         .catch(err => console.error("Favorite error:", err.response?.data || err));
//     };

//     axios.post(
//       url, 
//       { book_id: id }, // Ensure correct body structure
//       { headers: { Authorization: `Bearer ${token}` } }
//     )
//       .then(() => setIsFavorite(!isFavorite))
//       .catch(err => console.error("Favorite error:", err.response?.data || err));

//   // Submit rating
//   const submitRating = () => {
//     axios.post(
//       `http://127.0.0.1:8000/user/ratings/add`,
//       { book_id: id, rating },
//       { headers: { Authorization: `Bearer ${token}` } } // ✅ Send token
//     )
//       .then(() => alert("Rating submitted!"))
//       .catch(err => console.error("Rating error:", err));
//   };
  

//   // Submit comment
//   const submitComment = () => {
//     axios.post(
//       `http://127.0.0.1:8000/user/comments/add`,
//       { book_id: id, comment: comment },
//       { headers: { Authorization: `Bearer ${token}` } } // ✅ Send token
//     )
//       .then(() => {
//         setComments([...comments, { text: comment }]);
//         setComment(""); // Clear input
//       })
//       .catch(err => console.error("Comment error:", err));
//   };
  

//   if (!book) return <p>Loading...</p>;

//   return (
//     <div className="p-6 max-w-4xl mx-auto">
//       <h1 className="text-3xl font-bold mb-4">{book.volumeInfo.title}</h1>
//       <div className="flex gap-4">
//         <img src={book.volumeInfo.imageLinks?.thumbnail || "https://via.placeholder.com/150"} 
//              alt={book.volumeInfo.title} 
//              className="w-48 h-64 object-cover rounded-lg" />
//         <div>
//           <h2 className="text-xl font-semibold">Author: {book.volumeInfo.authors?.join(", ")}</h2>
//           <p className="text-gray-700 mt-2">{ book.volumeInfo.description.replace(/<\/?[^>]+(>|$)/g, "")}</p>
//           <p className="mt-2 font-semibold">⭐ {book.volumeInfo.averageRating || "Not Rated"}</p>

//           <button onClick={toggleFavorite} className="bg-blue-500 text-white px-4 py-2 rounded mt-2">
//             {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
//           </button>

//           <div className="mt-4">
//             <h3 className="text-lg font-semibold">Rate this book:</h3>
//             <input 
//               type="number" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} 
//               className="border p-2" />
//             <button onClick={submitRating} className="ml-2 bg-green-500 text-white px-4 py-2 rounded">
//               Submit
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="mt-6">
//         <h2 className="text-xl font-semibold">Comments</h2>
//         <textarea 
//           value={comment} onChange={(e) => setComment(e.target.value)}
//           className="w-full border p-2 mt-2" 
//           placeholder="Write your review..." />
//         <button onClick={submitComment} className="mt-2 bg-purple-500 text-white px-4 py-2 rounded">
//           Submit Comment
//         </button>

//         <div className="mt-4">
//           {comments.map((c, index) => (
//             <p key={index} className="border-b py-2">{c.text}</p>
//           ))}
//         </div>
//       </div>

//       <div className="mt-6">
//         <h2 className="text-xl font-semibold">Similar Books</h2>
//         <div className="flex gap-4 overflow-x-auto">
//           {similarBooks.map((book) => (
//             <div key={book.id} className="w-40">
//               <img src={book.image} alt={book.title} className="w-full h-48 object-cover rounded-lg" />
//               <h3 className="text-sm mt-2">{book.title}</h3>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default BookDetails;

// // import React, { useEffect, useState } from "react";
// // import { useLocation, useParams } from "react-router-dom";
// // import axios from "axios";

// // const BookDetails = () => {
// //   const location = useLocation();
// //   const { id } = useParams();
// //   const [book, setBook] = useState(location.state?.book || null);
// //   const [loading, setLoading] = useState(!book);

// //   useEffect(() => {
// //     if (!book) {
// //       // Fetch book details from Google Books API if not available from state
// //       axios.get(`http://127.0.0.1:8000/books/${id}`)
// //         .then((response) => {
// //           setBook(response.data);
// //           setLoading(false);
// //           const { 
// //             title, 
// //             authors = ["Unknown Author"], 
// //             description = "No description available.", 
// //             imageLinks = {}, 
// //             averageRating = "Not Rated" 
// //           } = book.volumeInfo;
          
// //         })
// //         .catch((error) => {
// //           console.error("Error fetching book details:", error);
// //           setLoading(false);
// //         });
// //     } else {
// //       setLoading(false);
// //     }
// //   }, [id, book]);

// //   if (loading) return <h2 className="text-center">Loading...</h2>;
// //   if (!book) return <h2 className="text-center">Book not found</h2>;

// //   const { title, authors, description, imageLinks, averageRating } = book.volumeInfo;

// //   return (
// //     <div className="p-6 max-w-4xl mx-auto">
// //       <h1 className="text-3xl font-bold mb-4">{title}</h1>
// //       <div className="flex gap-4">
// //         <img src={imageLinks.thumbnail || "https://via.placeholder.com/150"} 
// //              alt={title} className="w-48 h-64 object-cover rounded-lg" />
// //         <div>
// //           <h2 className="text-xl font-semibold">Author(s): {authors.join(", ")}</h2>
// //           <p className="text-gray-700 mt-2">{description}</p>
// //           <p className="mt-2 font-semibold">⭐ {averageRating}</p>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // export default BookDetails;
