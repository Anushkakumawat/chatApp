import mongoose from "mongoose";
import crypto from "crypto";

export const groupSch=new mongoose.Schema({
    name : {type:String,required:true,trim:true},
    description : {type:String,default:''},
    admin : {type:mongoose.Schema.Types.ObjectId,ref:'chats',required:true},
    members : [{type:mongoose.Schema.Types.ObjectId,ref:'chats'}],
    createAt : {type:Date,default:Date.now},
    image : {type:String,default:''},
    joinCode : {type:String,unique:true}
})

groupSch.pre("save", function (next) {
  if (!this.joinCode) {
    this.joinCode = crypto.randomBytes(4).toString("hex").toUpperCase(); 
    }
  next();
});

const grp=mongoose.model('groups',groupSch);
export default grp;
