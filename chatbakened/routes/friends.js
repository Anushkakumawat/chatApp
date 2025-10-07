  import mongoose from 'mongoose';
  import express from 'express';
  import FriendRequest from '../models/request.js';
  import User from '../config/db.js';
  import messages from '../models/message.js';
  import { authenticate } from '../middlewares/authMiddleware.js';

  const frirouter = express.Router();
  frirouter.use(authenticate);
  frirouter.get('/search/:username', async (req, res) => {
    const users = await User.find({ username: { $regex: req.params.username, $options: 'i' } });
    res.json(users);
  });

  frirouter.post("/request", async (req, res) => {
    const { fromId, toId } = req.body;
    console.log(req.body);
    console.log(fromId,toId);
    const request = new FriendRequest({ from: fromId, to: toId });
    const reqsave = await request.save();
    res.json(reqsave);
  });


  // Get all friend requests where the "to" field matches the user's ID
  frirouter.get('/friend-requests/:userId', async (req, res) => {
    try {
      const userId = req.params.userId;

      // Find all requests sent TO current user that are pending
      const requests = await FriendRequest.find({ to: userId, status: 'pending' })
        .populate('from', 'username')
        .populate('to', 'username'); // Populate usernames for frontend display

      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: 'Error fetching friend requests' });
    }
  });




  frirouter.post("/accept", async (req, res) => {
    const { requestId } = req.body;
    const request = await FriendRequest.findById(requestId).populate('from to');
    if (!request) return res.status(404).json({ error: 'Request not found' });

    request.status = 'accepted';
    await request.save();

    request.from.friends.push(request.to._id);
    request.to.friends.push(request.from._id);
    await request.from.save();
    await request.to.save();

    res.json({ message: 'Friend added' });
  });

  frirouter.get('/:userId', async (req, res) => {
    const { userId } = req.params;

 

    const user = await User.findById(userId).populate('friends');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json(user.friends);
  });

frirouter.get("/:userId/:friendId", async (req, res) => {
  try {
    const { userId, friendId } = req.params;
    console.log("Userid",userId);
    console.log("friendId",friendId);

    const chatHistory = await messages.find({
      $or: [
        { from: userId, to: friendId },
        { from: friendId, to: userId }
      ]
    }).sort({ createdAt: 1 });

    res.json(chatHistory);
  } catch (err) {
    console.error(err);
    res.status(500).json({ err: "failed to fetch messages" });
  }
});


  export default frirouter;
