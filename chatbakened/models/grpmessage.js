import mongoose from "mongoose";


export const grpMessageSch=new mongoose.Schema({
        group : {type:mongoose.Schema.Types.ObjectId,required:true,ref:'groups'},
        sender : {type:mongoose.Schema.Types.ObjectId,ref:'chats',required:true},
        message : {type:String,required:true},
        timestamp : {type:Date,default:Date.now},
        readby :[{type:mongoose.Schema.Types.ObjectId,ref:'chats'}]
})

const grpMessage=mongoose.model('grpmessages',grpMessageSch);
export default grpMessage;