// // // C:\Users\Ravi\Lasya_projects\CarpeLibro\frontend\src\components\Authentication.js

import React, { useState, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext"; // ✅ Correct Import

const Authentication = ({ type }) => {
  const { setUser } = useContext(AuthContext); // ✅ Correct Usage
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleAuth = (e) => {
    e.preventDefault();
    const endpoint = type === "login" ? "login" : "register";
    
    const payload = type === "login" 
      ? { email, password } 
      : { email, password, name };

    axios.post(`http://127.0.0.1:8000/auth/${endpoint}`, payload)
      .then(response => {
        alert("Success!");
        
        const userData = response.data;
        
        console.log("Login Response:", userData);

        if (type === "login") {
          localStorage.setItem("token", userData.token);
          localStorage.setItem("user", JSON.stringify(userData));
          setUser(userData); // ✅ Update AuthContext
          window.location.href = "/"; // Redirect to home
        }
      })
      .catch(error => alert("Error: " + (error.response?.data?.detail || "Something went wrong")));
  };

  return (
    <form onSubmit={handleAuth} className="p-4">
      <h2 className="text-xl font-bold">{type === "login" ? "Login" : "Register"}</h2>

      {type === "register" && (
        <input type="text" placeholder="Name" className="p-2 border rounded w-full my-2"
          value={name} onChange={(e) => setName(e.target.value)} required />
      )}

      <input type="email" placeholder="Email" className="p-2 border rounded w-full my-2"
        value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" className="p-2 border rounded w-full my-2"
        value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button type="submit" className="bg-blue-500 text-white p-2 rounded w-full">
        {type === "login" ? "Login" : "Register"}
      </button>
    </form>
  );
};

export default Authentication;
