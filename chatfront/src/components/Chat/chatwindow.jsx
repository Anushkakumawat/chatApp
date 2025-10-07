import "../../styles/chat.css";
import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { getAuthHeader } from "../../api";

const socket = io("http://localhost:5000");

function ChatPage({ userId }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [friendInfo, setFriendInfo] = useState(null);
  const messagesEndRef = useRef(null);
  const { friendId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFriendInfo = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/user/${friendId}`, {
          headers: {
            ...getAuthHeader(),
          },
        });
        setFriendInfo(res.data);
      } catch (err) {
        console.error("Error fetching friend info", err);
      }
    };

    if (friendId) {
      fetchFriendInfo();
    }
  }, [friendId]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/friend/${userId}/${friendId}`,
          {
            headers: {
              ...getAuthHeader(),
            },
          }
        );
        setMessages(res.data);
      } catch (err) {
        console.error("fetching messages error", err);
      }
    };
    fetchMessages();
  }, [userId, friendId]);

  useEffect(() => {
    socket.emit("register", userId);

    socket.on("private-message", (newMessage) => {
      if (
        (newMessage.from === userId && newMessage.to === friendId) ||
        (newMessage.from === friendId && newMessage.to === userId)
      ) {
        setMessages((prev) => [...prev, newMessage]);
      }
    });

    return () => {
      socket.off("private-message");
    };
  }, [userId, friendId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = () => {
    if (message.trim()) {
      const newMsg = { from: userId, to: friendId, text: message };
      socket.emit("private-message", newMsg);
      setMessages((prev) => [...prev, newMsg]);
      setMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="whatsapp-container">
      <div className="whatsapp-sidebar">
        <div className="sidebar-header">
          <div className="user-info">
            <div  style={{backgroundColor:"red"}} className="user-avatar">
              {friendInfo?.username?.charAt(0).toUpperCase() || "U"}
            </div>
            <span className="username">Armani (You)</span>
          </div>
          <div className="header-actions">
            <button className="icon-button">
              <i className="fas fa-status"></i>
            </button>
            <button className="icon-button">
              <i className="fas fa-comment"></i>
            </button>
            <button className="icon-button">
              <i className="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </div>

        <div className="search-container">
          <div className="search-input">
            <i className="fas fa-search"></i>
            <input type="text" placeholder="Search or start new chat" />
          </div>
        </div>

        <div className="chat-list">
          <div className="chat-item active">
            <div className="chat-avatar">
              {friendInfo?.username?.charAt(0).toUpperCase() || "F"}
            </div>
            <div className="chat-info">
              <div className="chat-name">{friendInfo?.username || "Friend"}</div>
              <div className="chat-preview">You: {messages[messages.length - 1]?.text || "Start a conversation"}</div>
            </div>
            <div className="chat-meta">
              <div className="chat-time">{formatTime(messages[messages.length - 1]?.timestamp)}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="whatsapp-chat">
        <div className="chat-header">
          <div className="header-left">
            <button className="back-button" onClick={() => navigate("/")}>
              <i className="fas fa-arrow-left"></i>
            </button>
            <div className="chat-avatar">
              {friendInfo?.username?.charAt(0).toUpperCase() || "F"}
            </div>
            <div className="chat-info">
              <div className="chat-name">{friendInfo?.username || "Friend"}</div>
              <div className="chat-status">online</div>
            </div>
          </div>
          <div className="header-actions">
            <button className="icon-button">
              <i className="fas fa-video"></i>
            </button>
            <button className="icon-button">
              <i className="fas fa-phone"></i>
            </button>
            <button className="icon-button">
              <i className="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </div>

        <div className="messages-container">
          <div className="message-date">Today</div>
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message ${msg.from === userId ? "sent" : "received"}`}
            >
              <div className="message-content">
                <div className="message-text">{msg.text}</div>
                <div className="message-time">{formatTime(msg.timestamp)}</div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <div className="input-container">
            <button className="emoji-button">
              <i className="far fa-smile"></i>
            </button>
            <button className="attach-button">
              <i className="fas fa-paperclip"></i>
            </button>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message"
              className="message-input"
            />
            <button onClick={handleSend} className="send-button">
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatPage;