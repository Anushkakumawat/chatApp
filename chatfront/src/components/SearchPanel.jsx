import React from "react";

const SearchPanel = ({
  searchQuery,
  setSearchQuery,
  handleSearch,
  searchResults,
  sendFriendRequestHandler,
  friendRequests,
  friends,
  setShowSearchResults
}) => {
  return (
    <div className="search-results-panel">
      <div className="search-header">
        <button className="back-button" onClick={() => setShowSearchResults(false)}>
          <i className="fas fa-arrow-left"></i>
        </button>
       
      </div>
      <div className="search-container">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input">
            <i className="fas fa-search"></i>
            <input 
              type="text" 
              placeholder="Search by username" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
        </form>
      </div>
      <div className="search-results-list">
        {searchResults.length > 0 ? (
          searchResults.map(user => (
            <div key={user._id} className="search-result-item">
              <div className="result-avatar">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="result-info">
                <div className="result-name">{user.username}</div>
              </div>
              <button 
                className="add-friend-btn"
                onClick={() => sendFriendRequestHandler(user._id)}
                disabled={friendRequests.some(req => req.from._id === user._id) || friends.some(f => f._id === user._id)}
              >
                {friends.some(f => f._id === user._id) 
                  ? "Friends" 
                  : friendRequests.some(req => req.from._id === user._id) 
                    ? "Request Sent" 
                    : "Add Friend"}
              </button>
            </div>
          ))
        ) : (
          <div className="no-results">
            <i className="fas fa-search"></i>
            <p>Search for users by username</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPanel;