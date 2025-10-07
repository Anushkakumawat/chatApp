import React from "react";

const RequestList = ({ friendRequests, acceptFriendRequest }) => {
  return (
    <div className="requests-list">
      {friendRequests.length > 0 ? (
        friendRequests.map(request => (
          <div key={request._id} className="request-item">
            <div className="request-avatar">
              {request.from.username.charAt(0).toUpperCase()}
            </div>
            <div className="request-info">
              <div className="request-name">{request.from.username}</div>
              <div className="request-text">wants to be your friend</div>
            </div>
            <div className="request-actions">
              <button 
                onClick={() => acceptFriendRequest(request._id)}
                className="accept-btn"
              >
                Accept
              </button>
            </div>
          </div>
        ))
      ) : (
        <p className="no-requests">No pending friend requests.</p>
      )}
    </div>
  );
};

export default RequestList;