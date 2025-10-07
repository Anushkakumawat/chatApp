import express from 'express';
import cors from 'cors';
import http from 'http'
import dotenv from "dotenv";
import { Server } from "socket.io";
import bodyParser from 'body-parser';
import Loginroute from './routes/Loginroute.js';
import { registerSocketHandlers } from "./config/socket.js";
import friend from './routes/friends.js';
import group from './routes/group.js';

dotenv.config();


const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});
const corsOptions = {
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
};

app.use(cors(corsOptions)); 
app.use(express.json());
// app.use(bodyParser.json());

app.use("/",Loginroute)
app.use("/friend",friend)
app.use("/group",group)

registerSocketHandlers(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
