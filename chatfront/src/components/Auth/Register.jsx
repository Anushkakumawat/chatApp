import React, { useState } from "react";
import "../../styles/login.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";


const Register = () => {
  const [username, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState('');
  // const [error, setError] = useState('');
  const navigate = useNavigate();

 const handleSubmit = async (e) => {
  e.preventDefault();

   if (password !== confirmPassword) {
      alert("Password should be matched")
      return;
    }
   

  try {
    const response = await axios.post("http://localhost:5000/register", {
      username,
      email,
      password: password,
      confirmPassword: password,

    });
    alert("Signup successful!");
    navigate("/login");
  } catch (err) {
    alert(err.response?.data?.message || "Signup failed");
  }
};

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Sign Up</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            required
            onChange={(event) => setUserName(event.target.value)}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            required
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            required
            onChange={(event) => setPassword(event.target.value)}
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            required
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
          <button type="submit">Register</button>
        </form>
        <p className="toggle-text">
          Already have an account? <a href="/login" className="togglea"> Login</a>
        </p>
      </div>
    </div>
  );
};

export default Register;
