import mongoose from 'mongoose';
import express from 'express';
import grp from '../models/grp.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import grpMessage from '../models/grpmessage.js';


const grprouter = express.Router();
grprouter.use(authenticate);

grprouter.post("/", async (req, res) => {
    try {
        const { name, description, members } = req.body;
        if (!members.every(m => mongoose.isValidObjectId(m))) {
            return res.status(400).json({ message: "Invalid member id(s)" });
        }

        const group = new grp({
            name,
            description,
            admin: new mongoose.Types.ObjectId(req.user.id),
            members: [
                ...members.map(m => new mongoose.Types.ObjectId(m)),
                new mongoose.Types.ObjectId(req.user.id)   // ✅ comma added
            ]

        })
        await group.save();
        await group.populate('members', 'username email');
        await group.populate('admin', 'username email');
        console.log(group);
        res.status(201).json(group);
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message });
        console.log(error);
    }

})

grprouter.get("/user/:userid", async (req, res) => {
    try {
        const groups = await grp.find({
            members: new mongoose.Types.ObjectId(req.params.userid)
        })
            .populate("members", "username email")
            .populate("admin", "username email");

        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

grprouter.get("/:groupid", async (req, res) => {
    try {
        const group = await grp.findOne({
            _id: req.params.groupid,
            members: new mongoose.Types.ObjectId(req.chats.id)
        })
            .populate("members", "username email")
            .populate("admin", "username email");

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }
        res.json(group);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// grprouter.get('/:groupid',async (res,req)=>{
//     try{
//         const group=await grp.findOne({
//             _id:req.params.groupid,
//             members:new mongoose.Types.ObjectId(req.chats.id)
//         })
//         .populate('members','username email')
//         .populate('admin','username');
//         if(!group){

//             res.status(500).json({message:error.message});
//         }
//         res.json(group);
//     }catch(error){

//             res.status(500).json({message:error.message});
//     }
// })

grprouter.post('/:groupid/members', async (req, res) => {
    try {
        const { userid } = req.body;
        const group = await grp.findOne({
            _id: req.params.groupid,
            admin: new mongoose.Types.ObjectId(req.chats.id)
        })

        if (!group) {
            res.status(500).json({ message: "Group not found" });
        }
        let userIds = Array.isArray(userid) ? userid : [userid];

        userIds.forEach(userId => {
            if (!group.members.includes(userId)) {
                group.members.push(userId);
            }
        });
        await group.save();
        await group.populate('members', 'username email');
        res.json(group);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

grprouter.delete('/:groupid/members/:userid', async (req, res) => {
    try {
        const { groupid, userid } = req.params;


        const group = await grp.findOne({
            _id: groupid,
            admin: new mongoose.Types.ObjectId(req.chats.id)
        })
        if (!group) {
            res.status(500).json({ message: "Group not found" });
        }
        if (userid == group.admin) {
            return res.status(400).json({ message: 'Cannot remove admin from group' });
        }
        group.members = group.members.filter(memberid =>
            memberid != userid
        )
        await group.save();
        res.json({ message: 'Member removed successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });

    }
})
grprouter.post("/:groupid/messages", async (req, res) => {
    try {
        const { groupid } = req.params;
        const { message } = req.body;
        console.log("group", groupid);
        console.log("message", req.body);
        console.log("hey", req.user);
        const senderid = new mongoose.Types.ObjectId(req.user.id);

        const group = await grp.findById(groupid);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (!group.members.includes(senderid)) {
            return res.status(403).json({ message: "Not a member of this group" });
        }

        const newMessage = new grpMessage({
            group: groupid ? new mongoose.Types.ObjectId(groupid) : undefined,
            sender: senderid,
            message: message,
        });
        console.log("📩 Document to save:", newMessage);

        await newMessage.save();
        await newMessage.populate("sender", "username email");

        res.status(201).json(newMessage);

    } catch (err) {
        console.error("Error saving group message:", err); // 👈 add this
        res.status(500).json({ message: err.message });
    }
});


grprouter.get("/:groupid/messages", async (req, res) => {
    try {
        const { groupid } = req.params;

        const messages = await grpMessage.find({
            group: groupid
        })
            .populate("sender", "username email")
            .sort({ timestamp: 1 });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})


grprouter.post("/join", async (req, res) => {
  try {
    const { code } = req.body;
    const userId = req.user.id;

    const group = await grp.findOne({ joinCode: code });
    if (!group) {
      return res.status(404).json({ message: "Invalid group code" });
    }

    if (group.members.includes(userId)) {
      return res.status(400).json({ message: "Already a member" });
    }

    group.members.push(userId);
    await group.save();

    res.json({ message: "Joined group successfully", group });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


export default grprouter;