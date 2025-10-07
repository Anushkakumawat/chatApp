import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import "../styles/FriendSystem.css";
import "../styles/DarkTheme.css";
import { useAuth } from "./Auth/AuthContext";
import {
  searchUsers,
  sendFriendRequest,
  getFriends,
  API_URL,
  getAuthHeader,
  fetchGroupMessage,
  fetchGroups
} from '../api';
import axios from 'axios';
import GroupCreateModal from "./GroupCreateModel";

import GroupList from "./GroupList";
import ContactList from "./ContactList";
import RequestList from "./RequestList";
import ChatArea from "./ChatArea";
import FriendList from "./FriendList";
import SearchPanel from "./SearchPanel";
import { Link, Routes, Route, useNavigate } from "react-router-dom";
import JoinGroupModal from "./JoinGroupModel";

const socket = io("http://localhost:5000");

function FriendSystem() {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("chats");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [isGroupChat, setIsGroupChat] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState({});
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showJoinGroup, setShowJoinGroup] = useState(false);

  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  // Fetch friend requests, friends, and groups on component mount
  useEffect(() => {
    if (currentUser) {
      fetchFriendRequests();
      fetchFriends();
      fetchUserGroups();
    }
  }, [currentUser]);

  useEffect(() => {
    if (selectedChat) {
      if (isGroupChat) {
        fetchGroupMessages(selectedChat._id);
      } else {
        fetchMessages(selectedChat._id);
      }
    }
  }, [selectedChat, isGroupChat]);

  useEffect(() => {
    socket.emit("register", currentUser?._id);

    socket.on("private-message", (newMessage) => {
      if (
        (newMessage.from === currentUser?._id && newMessage.to === selectedChat?._id) ||
        (newMessage.from === selectedChat?._id && newMessage.to === currentUser?._id)
      ) {
        if (!isGroupChat) {
          setMessages(prev => {
            const friendId = newMessage.from === currentUser?._id ? newMessage.to : newMessage.from;
            return {
              ...prev,
              [friendId]: [...(prev[friendId] || []), newMessage]
            };
          });
        }
      }
    });

    socket.on("group-message", (newMessage) => {
      if (isGroupChat && selectedChat && newMessage.group === selectedChat._id) {
        setMessages(prev => ({
          ...prev,
          [newMessage.group]: [...(prev[newMessage.group] || []), newMessage]
        }));
      }
    });

    return () => {
      socket.off("private-message");
      socket.off("group-message");
    };
  }, [currentUser, selectedChat, isGroupChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchFriendRequests = async () => {
    try {
      const res = await fetch(`${API_URL}/friend/friend-requests/${currentUser._id}`, {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });

      if (!res.ok) {
        throw new Error(`Failed: ${res.status}`);
      }

      const data = await res.json();
      setFriendRequests(data);
    } catch (error) {
      console.error('Error fetching friend requests:', error);
    }
  };

  const fetchFriends = async () => {
    try {
      const data = await getFriends(currentUser._id);
      setFriends(data);
    } catch (error) {
      console.error('Error fetching friends:', error);
    }
  };

  const fetchUserGroups = async () => {
    try {
      const data = await fetchGroups(currentUser._id);
      setGroups(data);
    } catch (error) {
      console.error('Error fetching groups:', error);
    }
  };

  const fetchMessages = async (friendId) => {
    try {
      const res = await axios.get(`http://localhost:5000/friend/${currentUser._id}/${friendId}`, {
        headers: {
          ...getAuthHeader(),
        },
      });
      setMessages(prev => ({
        ...prev,
        [friendId]: res.data
      }));
    } catch (err) {
      console.error("fetching messages error", err);
    }
  };

  const fetchGroupMessages = async (groupId) => {
    try {
      const data = await fetchGroupMessage(groupId);
      setMessages(prev => ({
        ...prev,
        [groupId]: data
      }));
    } catch (err) {
      console.error("fetching group messages error", err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      try {
        const results = await searchUsers(searchQuery);
        setSearchResults(results.filter(user => user._id !== currentUser._id));
        setShowSearchResults(true);
      } catch (error) {
        console.error('Error searching users:', error);
      }
    } else {
      setShowSearchResults(false);
    }
  };

  const sendFriendRequestHandler = async (toUserId) => {
    try {
      await sendFriendRequest(currentUser._id, toUserId);
      alert('Friend request sent!');
      setSearchQuery("");
      setShowSearchResults(false);
      fetchFriendRequests();
    } catch (error) {
      console.error('Error sending friend request:', error);
      alert('Failed to send friend request');
    }
  };

  const acceptFriendRequest = async (requestId) => {
    try {
      await fetch(`${API_URL}/friend/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ requestId })
      });
      alert('Friend request accepted!');
      fetchFriendRequests();
      fetchFriends();
    } catch (error) {
      console.error('Error accepting friend request:', error);
      alert('Failed to accept friend request');
    }
  };

  const handleSend = async () => {
    if (message.trim() && selectedChat) {
      if (isGroupChat) {
        try {
          const res = await axios.post(
            `${API_URL}/group/${selectedChat._id}/messages`,
            { message },
            { headers: { ...getAuthHeader() } }
          );

          const newMsg = res.data;
          socket.emit("group-message", newMsg);

          setMessages(prev => ({
            ...prev,
            [selectedChat._id]: [...(prev[selectedChat._id] || []), newMsg]
          }));
        } catch (err) {
          console.error("Error sending group message:", err);
        }
      } else {
        const newMsg = {
          from: currentUser._id,
          to: selectedChat._id,
          text: message,
          timestamp: new Date()
        };

        socket.emit("private-message", newMsg);

        setMessages(prev => ({
          ...prev,
          [selectedChat._id]: [...(prev[selectedChat._id] || []), newMsg]
        }));
      }
      setMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const handleGroupCreated = (newGroup) => {
    setGroups(prev => [...prev, newGroup]);
    setShowCreateGroup(false);
  };

  return (
    <div className="whatsapp-app dark-theme">
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="user-info">
            <div className="user-avatar" onClick={()=>{navigate("/chats")}}>
              {currentUser?.username?.charAt(0).toUpperCase()}
            </div>
            <span className="username">{currentUser?.username}</span>
          </div>
          <div className="header-actions">
            <button
              className="icon-button"
              onClick={() => navigate("/create-group")}
              title="Create Group"
            >
              <i className="fas fa-users"></i>
            </button>

            <button
              className="icon-button"
              onClick={() => setShowSearchResults(!showSearchResults)}
              title="Add Friend"
            >
              <i className="fas fa-user-plus"></i>
            </button>
            {/* <button className="icon-button">
              <i className="fas fa-ellipsis-v"></i>
            </button> */}
            <button className="logbtn" onClick={() => setShowJoinGroup(true)}>Join Group</button>
            {showJoinGroup && <JoinGroupModal onClose={() => setShowJoinGroup(false)} />}

            <button className="logbtn" onClick={logout}>LogOut</button>
          </div>
        </div>

        {showSearchResults ? (
          <SearchPanel
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            handleSearch={handleSearch}
            searchResults={searchResults}
            sendFriendRequestHandler={sendFriendRequestHandler}
            friendRequests={friendRequests}
            friends={friends}
            setShowSearchResults={setShowSearchResults}
          />
        ) : (
          <>
            <div className="tabs">
              <Link to="/chats"style={{color:"white",textDecoration:"None"}} className={activeTab === "chats" ? "active" : ""}>
                Chats
              </Link>

              <Link to="/groups" style={{color:"white",textDecoration:"None"}} className={activeTab === "chats" ? "active" : ""}>
                Groups
              </Link>
              <Link to="/contacts" style={{color:"white",textDecoration:"None"}} className={activeTab === "chats" ? "active" : ""}>
                Friends
              </Link>
              <Link to="/requests" style={{color:"white",textDecoration:"None"}} className={activeTab === "chats" ? "active" : ""}>
                Requests ({friendRequests.length})
              </Link>
            </div>

            <div className="search-container">
              <div className="search-input">
                <i className="fas fa-search"></i>
                <input
                  type="text"
                  placeholder="Search or start new chat"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setShowSearchResults(true)}
                />
              </div>
            </div>

            <div className="tab-content">
              <Routes>
                <Route
                  path="/chats"
                  element={
                    <FriendList
                      friends={friends}
                      selectedChat={selectedChat}
                      isGroupChat={isGroupChat}
                      setSelectedChat={setSelectedChat}
                      setIsGroupChat={setIsGroupChat}
                      messages={messages}
                      friendRequests={friendRequests}
                    />
                  }
                />
                <Route
                  path="/groups"
                  element={
                    <GroupList
                      groups={groups}
                      selectedChat={selectedChat}
                      isGroupChat={isGroupChat}
                      setSelectedChat={setSelectedChat}
                      setIsGroupChat={setIsGroupChat}
                      messages={messages}
                    />
                  }
                />
                <Route path="/contacts" element={<ContactList friends={friends} />} />
                <Route
                  path="/requests"
                  element={
                    <RequestList
                      friendRequests={friendRequests}
                      acceptFriendRequest={acceptFriendRequest}
                    />
                  }
                />
              </Routes>
            </div>

          </>
        )}
      </div>

      <ChatArea
        selectedChat={selectedChat}
        isGroupChat={isGroupChat}
        message={message}
        setMessage={setMessage}
        messages={messages}
        currentUser={currentUser}
        handleSend={handleSend}
        handleKeyPress={handleKeyPress}
        messagesEndRef={messagesEndRef}
      />
      <Routes>
        <Route
          path="/create-group"
          element={
            <GroupCreateModal
              isOpen={true}
              onClose={() => navigate("/groups")}
              onGroupCreated={(newGroup) => {
                setGroups((prev) => [...prev, newGroup]);
                navigate("/groups");
              }}
              friends={friends}
            />
          }
        />
      </Routes>


    </div>
  );
}

export default FriendSystem;