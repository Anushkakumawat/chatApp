import mongoose from "mongoose";


export const messageSch=new mongoose.Schema({
    from:{type:mongoose.Schema.Types.ObjectId,ref:'chats',required:true},   
    to:{type:mongoose.Schema.Types.ObjectId,ref:'chats',required:true},
    text:{type:String,required:true},
    createAt:{type:Date,default:Date.now}
})
const messages= mongoose.model('messages',messageSch);
export default messages;