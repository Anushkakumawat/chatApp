// src/services/groupService.js
import axios from "axios";
import { API_URL, getAuthHeader } from "./api"; // make sure API_URL = "http://localhost:5000/api" or your backend URL

// ✅ Create a new group
export const createGroup = async (groupData) => {
  return axios.post(`${API_URL}/groups`, groupData, getAuthHeader());
};

// ✅ Get group by ID (only if user is a member)
export const getGroupById = async (groupId) => {
  return axios.get(`${API_URL}/groups/${groupId}`, getAuthHeader());
};

// ✅ Add members to a group (only admin)
export const addMembersToGroup = async (groupId, userIds) => {
  return axios.post(
    `${API_URL}/groups/${groupId}/members`,
    { userid: userIds },
    getAuthHeader()
  );
};

// ✅ Remove a member from group (only admin)
export const removeMemberFromGroup = async (groupId, userId) => {
  return axios.delete(
    `${API_URL}/groups/${groupId}/members/${userId}`,
    getAuthHeader()
  );
};

// ✅ Send a message to group
export const sendGroupMessage = async (groupId, message) => {
  return axios.post(
    `${API_URL}/groups/${groupId}/messages`,
    { message },
    getAuthHeader()
  );
};

// ✅ Get all messages of a group
export const getGroupMessages = async (groupId) => {
  return axios.get(`${API_URL}/groups/${groupId}/messages`, getAuthHeader());
};
