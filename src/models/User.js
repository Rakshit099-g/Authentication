const mongoose = require("mongoose")
const { path } = require("../app")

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
        unique:[true,"Password must be unique"]

    }
})

const User = mongoose.model("User",userSchema);
module.exports = User