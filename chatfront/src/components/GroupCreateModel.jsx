// src/components/GroupCreateModal.js
import React, { useState } from 'react';
import { createGroup } from '../api';
import "../styles/GroupChat.css";

const GroupCreateModal = ({ isOpen, onClose, onGroupCreated, friends }) => {
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const toggleMemberSelection = (memberId) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== memberId));
    } else {
      setSelectedMembers([...selectedMembers, memberId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!groupName.trim() || selectedMembers.length === 0) {
      alert('Please provide a group name and select at least one member');
      return;
    }

    setLoading(true);
    try {
      const groupData = {
        name: groupName,
        description: groupDescription,
        members: selectedMembers
      };
      
      const newGroup = await createGroup(groupData);
      onGroupCreated(newGroup);
      setGroupName('');
      setGroupDescription('');
      setSelectedMembers([]);
      onClose();
    } catch (error) {
      console.error('Error creating group:', error);
      alert('Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Create New Group</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Group Name</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Description (Optional)</label>
            <textarea
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              placeholder="Enter group description"
              rows="3"
            />
          </div>
          
          <div className="form-group">
            <label>Select Members</label>
            <div className="members-list">
              {friends.map(friend => (
                <div key={friend._id} className="member-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(friend._id)}
                      onChange={() => toggleMemberSelection(friend._id)}
                    />
                    <span className="member-name">{friend.username}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
          
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GroupCreateModal;