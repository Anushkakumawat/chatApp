import React from "react";

const GroupList = ({
  groups,
  selectedChat,
  isGroupChat,
  setSelectedChat,
  setIsGroupChat,
  messages
}) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="groups-list">
      {groups.map(group => (
        <div 
          key={group._id} 
          className={`group-item ${selectedChat?._id === group._id && isGroupChat ? "active" : ""}`}
          onClick={() => {
            setSelectedChat(group);
            setIsGroupChat(true);
          }}
        >
          <div className="group-avatar">
            <i className="fas fa-users"></i>
          </div>
          <div className="group-info">
            <div className="group-name">{group.name}</div>
            <div className="group-preview">
              {group.description || `${group.members?.length || 0} members`}
            </div>
          </div>
          <div className="group-meta">
            <div className="group-time">
              {messages[group._id]?.length > 0 
                ? formatTime(messages[group._id][messages[group._id].length - 1].timestamp)
                : ""}
            </div>
          </div>
        </div>
      ))}
      {groups.length === 0 && (
        <div  className="no-groups">
          <i className="fas fa-users"></i>
          <p>No groups yet. Create your first group!</p>
        </div>
      )}
    </div>
  );
};

export default GroupList;