// C:\Users\Ravi\Lasya_projects\CarpeLibro\frontend\src\pages\Login.js
import { useState } from "react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    fetch("http://127.0.0.1:8000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.token) {
          console.log("Token received:", data.token);
          localStorage.setItem("token", data.token); // Store token for authentication
          window.location.href = "/dashboard"; // Redirect after login
        } else {
          alert("Login failed! Please check your credentials.");
        }
      })
      .catch((error) => console.error("Login error:", error));
  };

  return (
    <div>
      <h2>Login</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}

export default Login;
