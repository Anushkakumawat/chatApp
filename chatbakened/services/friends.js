import FriendRequest from '../models/request.js';

export const checkFriendship = async (userId1, userId2) => {
  const friendship = await FriendRequest.findOne({
    $or: [
      { from: userId1, to: userId2, status: 'accepted' },
      { from: userId2, to: userId1, status: 'accepted' }
    ]
  });
  return !!friendship;
};