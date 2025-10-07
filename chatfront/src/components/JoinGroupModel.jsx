import React, { useState } from "react";
import axios from "axios";
import { getAuthHeader } from "../api";
import "../styles/JoinGroupModal.css";
import { useNavigate } from "react-router-dom";

export default function JoinGroupModal({ onClose }) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"
  const navigate=useNavigate();

  const handleJoin = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/group/join",
        { code },
        {
          headers: {
            ...getAuthHeader(),
          },
          withCredentials: true,
        }
      );
      navigate("/groups");
      setMessage(res.data.message);
      setMessageType("success");
      // Close modal after 2 seconds on success
      setTimeout(() => {
        onClose();
      }, 20);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error joining group");
      setMessageType("error");
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="join-group-modal" onClick={handleOverlayClick}>
      <div className="modal-content">
        <h2>Join Group</h2>
        <input
          type="text"
          placeholder="Enter group code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
        />
        <div className="button-group">
          <button onClick={handleJoin}>Join Group</button>
          <button onClick={onClose}>Cancel</button>
        </div>
        {message && (
          <p className={`message ${messageType}`}>{message}</p>
        )}
      </div>
    </div>
  );
}