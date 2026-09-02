const mongoose = require("mongoose")

const otpSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true,"Email is required"]
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"

    },
    otpHash:{
        type:String,
        required:[true,"Otp is required"]
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 300
    }
})
const otpModel = mongoose.model("otpModel",otpSchema)
module.exports = otpModel