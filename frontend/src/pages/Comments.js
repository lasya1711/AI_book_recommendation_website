import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext";

const Comments = () => {
  const { user } = useContext(AuthContext);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/user/comments", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
    .then(response => setComments(response.data.comments))
    .catch(error => console.error("Error fetching comments", error));
  }, []);

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">My Comments</h2>
      <ul>
        {comments.map((comment) => (
          <li key={comment.id} className="p-2 border-b">
            <strong>{comment.book_title}</strong>: {comment.text}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Comments;
