

export const API_URL = 'http://localhost:5000';
import axios from "axios";

// ✅ Token getter
export function getAuthHeader() {
  const token = localStorage.getItem("authToken"); // or sessionStorage
  console.log(token);
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

// ✅ Centralized fetch wrapper
async function apiFetch(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${url}`, { ...options, headers });

  // 🔴 Handle auto-logout when token expired or rejected
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("authToken");
    window.location.reload();
    window.location.href = "/login"; // redirect to login
    throw new Error("Session expired. Please login again.");
  }

  return res.json();
}

// ✅ Your API calls now use apiFetch
export async function searchUsers(username) {
  return apiFetch(`/friend/search/${username}`);
}

export async function sendFriendRequest(fromId, toId) {
  return apiFetch(`/friend/request`, {
    method: 'POST',
    body: JSON.stringify({ fromId, toId }),
  });
}

export async function getFriends(userId) {
  if (!userId) throw new Error("getFriends called without userId");
  return apiFetch(`/friend/${userId}`);
}

export const getMessages = (roomId) => {
  return apiFetch(`/messages/${roomId}`);
};

export const getUserDetails = (userId) => {
  return apiFetch(`/users/${userId}`);
};




export const fetchGroups = async (userId) => {
  const res = await axios.get(`${API_URL}/group/user/${userId}`, { headers: getAuthHeader() });
  return res.data;
};

export const fetchGroupMessage = async (groupId) => {
  const res = await axios.get(`${API_URL}/group/${groupId}/messages`, { headers: getAuthHeader() });
  return res.data;
};

export const createGroup = async (groupData) => {
  const res = await axios.post(`${API_URL}/group/`, groupData, { headers: getAuthHeader() });
  return res.data;
};

