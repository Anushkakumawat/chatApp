import React from "react";

const FriendList = ({
  friends,
  selectedChat,
  isGroupChat,
  setSelectedChat,
  setIsGroupChat,
  messages,
  friendRequests
}) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chat-list">
      {friends.map(friend => (
        <div 
          key={friend._id} 
          className={`chat-item ${selectedChat?._id === friend._id && !isGroupChat ? "active" : ""}`}
          onClick={() => {
            setSelectedChat(friend);
            setIsGroupChat(false);
          }}
        >
          <div className="chat-avatar">
            {friend.username.charAt(0).toUpperCase()}
          </div>
          <div className="chat-info">
            <div className="chat-name">{friend.username}</div>
            <div className="chat-preview">
              {messages[friend._id]?.length > 0 
                ? `${messages[friend._id][messages[friend._id].length - 1].text?.substring(0, 30) || "Media message"}...`
                : "Start a conversation"}
            </div>
          </div>
          <div className="chat-meta">
            <div className="chat-time">
              {messages[friend._id]?.length > 0 
                ? formatTime(messages[friend._id][messages[friend._id].length - 1].timestamp)
                : ""}
            </div>
            {friendRequests.some(req => req.from._id === friend._id) && (
              <div className="pending-badge">Pending</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FriendList;