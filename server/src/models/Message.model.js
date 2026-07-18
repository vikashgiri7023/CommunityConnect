const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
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

text:{
type:String,
default:""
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
{timestamps:true}
);

module.exports =
mongoose.model("Message",messageSchema);