import React from "react";

const ChatArea = ({
  selectedChat,
  isGroupChat,
  message,
  setMessage,
  messages,
  currentUser,
  handleSend,
  handleKeyPress,
  messagesEndRef
}) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="chat-container">
      {selectedChat ? (
        <>
          <div className="chat-header">
            <div className="header-left">
              <div className={`chat-avatar ${isGroupChat ? "group" : ""}`}>
                {isGroupChat ? (
                  <i className="fas fa-users"></i>
                ) : (
                  selectedChat.username.charAt(0).toUpperCase()
                )}
              </div>
              <div className="chat-info">
                <div className="chat-name">
                  {isGroupChat ? selectedChat.name : selectedChat.username}
                </div>
                <div className="chat-status">
                  {isGroupChat ? `${selectedChat.members?.length || 0} members` : "online"}
                </div>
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
            {messages[selectedChat._id]?.length > 0 && (
              <div className="message-date">
                {formatDate(messages[selectedChat._id][0].timestamp)}
              </div>
            )}
            {messages[selectedChat._id]?.map((msg, index) => (
              <div
                key={index}
                className={`message ${
                  (isGroupChat ? msg.sender?._id === currentUser._id : msg.from === currentUser._id) 
                  ? "sent" : "received"
                }`}
              >
                {isGroupChat && msg.sender?._id !== currentUser._id && (
                  <div className="sender-name">
                    {msg.sender?.username}
                  </div>
                )}
                <div className="message-content">
                  <div className="message-text">{isGroupChat ? msg.message : msg.text}</div>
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
        </>
      ) : (
        <div className="no-chat-selected">
          <div className="no-chat-content">
            <i className="fas fa-comments"></i>
            <h2>Keep your phone connected</h2>
            <p>WhatsApp connects to your phone to sync messages. To reduce data usage, connect your phone to Wi-Fi.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatArea;