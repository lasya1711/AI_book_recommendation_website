// // C:\Users\Ravi\Lasya_projects\CarpeLibro\frontend\src\context\AuthContext.js
import React, { createContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode"; // ✅ Correct import for latest version

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      try {
        const decodedToken = jwtDecode(storedToken); // ✅ Decode JWT
        console.log("Decoded Token:", decodedToken); // Debugging
        setUser({ email: decodedToken.email }); // ✅ Set user with email
      } catch (error) {
        console.error("Error decoding token:", error);
        localStorage.removeItem("token"); // Clear invalid token
      }
    }
  }, []);

  // useEffect(() => {
  //   const storedUser = localStorage.getItem("user");
  //   if (storedUser) {
  //     setUser(JSON.parse(storedUser));
  //     console.log("Loaded user from localStorage:", storedUser); // ✅ Debug

  //   }
  // }, []);

  const handleLogout = () => {
    localStorage.removeItem("user"); 
    localStorage.removeItem("token"); 
    setUser(null); 
  };

  return (
    <AuthContext.Provider value={{ user, setUser, handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
