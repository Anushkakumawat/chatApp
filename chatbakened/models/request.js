import mongoose from "mongoose";


export const friendRequestSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'chats' },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'chats' },
  status: { type: String, enum: ['pending', 'accepted'], default: 'pending' }
});

export default mongoose.model('FriendRequest', friendRequestSchema);