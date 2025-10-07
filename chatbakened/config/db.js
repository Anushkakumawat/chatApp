import mongoose from 'mongoose';

mongoose.connect("mongodb://localhost:27017/chat");

const Sch = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  confirmpassword: String,
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'chats' }], // ✅ add friends field here

});

const User = mongoose.model('chats', Sch);

export default User;
