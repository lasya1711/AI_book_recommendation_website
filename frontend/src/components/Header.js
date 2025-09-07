// // // // frontend/src/components/Header.js

import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";

const Header = ({ setSearchResults }) => {
  const { user, handleLogout } = useContext(AuthContext);
  const navigate = useNavigate(); // ✅ Moved useNavigate here

  console.log("User in Header:", user); // ✅ Debugging log

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const handleLogoClick = () => {
    if (setSearchResults) setSearchResults([]);
    navigate("/");
  };

  const handleLogoutClick = () => {
    console.log("Logging out..."); // ✅ Debug log
    handleLogout(); // Call logout function
    navigate("/login"); // ✅ Redirect to login page after logout
  };

  return (
    <header className="p-4 bg-gray-800 text-white flex justify-between items-center">
      <button onClick={handleLogoClick} className="text-2xl font-bold">
        CarpeLibro
      </button>
      <nav className="relative">
        {user ? (
          <>
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="mr-4 px-3 py-1 bg-gray-700 rounded-md"
            >
              Profile
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-black shadow-lg rounded-lg z-50">
                <div className="p-2 border-b border-gray-200">
                  <p className="font-bold">{user.name}</p>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
                <ul>
                  <li>
                    <Link to="/change-password" className="block p-2 hover:bg-gray-100">
                      Change Password
                    </Link>
                  </li>
                  <li>
                    <Link to="/favorites" className="block p-2 hover:bg-gray-100">
                      Favorite List
                    </Link>
                  </li>
                  <li>
                    <Link to="/ratings" className="block p-2 hover:bg-gray-100">
                      My Ratings
                    </Link>
                  </li>
                  <li>
                    <Link to="/comments" className="block p-2 hover:bg-gray-100">
                      My Comments
                    </Link>
                  </li>
                </ul>
                <button
                  onClick={handleLogoutClick} // ✅ Fix logout button
                  className="w-full text-left p-2 bg-red-500 text-white hover:bg-red-600"
                >
                  Logout
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <Link to="/login" className="mr-4">Login</Link>
            <Link to="/register" className="mr-4">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
