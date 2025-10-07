import grpMessage from "../models/grpmessage.js";
import messages from "../models/message.js";

const onlineUsers = new Map();

export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    console.log("✅ New client:", socket.id);

    // Register user
    socket.on("register", (userId) => {
      onlineUsers.set(userId, socket.id);
      console.log(`🟢 User ${userId} registered with socket ${socket.id}`);
    });

  socket.on("join-group", async ({ userId, groupid }) => {
  socket.join(groupid);
  console.log(`👥 User ${userId} joined group ${groupid}`);
});

socket.on("leave-group", async ({ userId, groupid }) => {
  socket.leave(groupid);
  console.log(`👋 User ${userId} left group ${groupid}`);
});

    socket.on("group-message",async({groupid,from,text})=>{
      try{
          const newMessage=new grpMessage({
            group:groupid,
            sender:from,
            message:text
          })
          await newMessage.save();

          io.to(groupid).emit("group-messages",{
            groupid,
            from,
            text,
            timestamp:newMessage.timestamp
          })
          console.log(`📩 Group ${groupid}: ${from} -> ${text}`);
      }catch (err) {
        console.error("❌ Error saving group message:", err);
      }
    })

    // Private message
    socket.on("private-message", async ({ from, to, text }) => {
  const newMessage = new messages({ from, to, text });
  await newMessage.save();

  const receiverSocketId = onlineUsers.get(to);
  // const senderSocketId = onlineUsers.get(from);

  // Send to receiver
  if (receiverSocketId) {
    io.to(receiverSocketId).emit("private-message", { from, to, text });
  }

  // Send to sender
  
});


    // Disconnect
    socket.on("disconnect", () => {
      for (let [userId, id] of onlineUsers) {
        if (id === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
      console.log("❌ Client disconnected", socket.id);
    });
  });
};
