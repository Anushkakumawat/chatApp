import React from "react";

const ContactList = ({ friends }) => {
  return (
    <div className="contacts-list">
      {friends.map(friend => (
        <div key={friend._id} className="contact-item">
          <div className="contact-avatar">
            {friend.username.charAt(0).toUpperCase()}
          </div>
          <div className="contact-info">
            <div className="contact-name">{friend.username}</div>
            <div className="contact-status">online</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ContactList;