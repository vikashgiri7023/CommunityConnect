const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
{
  taskId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Task",
    required:true
  },

  sender:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
  },

  receiver:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
  },

  text:{
    type:String,
    default:null
  },

  image:{
    type:String,
    default:null
  },

  seen:{
    type:Boolean,
    default:false
  }

},
{ timestamps:true }
);

module.exports = mongoose.model("Chat", chatSchema);