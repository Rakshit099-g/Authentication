const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true,"Username is required"],
        unique:[true,"Username must be unique"]
    },
    username:{
        type:String,
        required:[true,"Username is required"],
        unique:[true,"Username must be unique"]
    },
    password:{
        type:String,
        required:[true,"Password is required"],

    },
    verified:{
        type:Boolean,
        default:false
    }
})

const User = mongoose.model("User",userSchema);
module.exports = User