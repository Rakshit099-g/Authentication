const User = require("../models/User")
const crypto = require("crypto") // for hashing we require package crypto 
const jwt = require("jsonwebtoken") //for creating a token this jwt requires "secret" 

module.exports.registerUser = async (req,res)=>{
    const {email,username,password} = req.body
    const isAlreadyRegistered = await User.findOne({
        $or:[
            {username},
            {email}
        ]
    })    
    if(isAlreadyRegistered){
        return res.status(409).json({
            message:"Username or email already exists"
        })
    }
    const hashPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

    const User = await User.create({
        username,
        email,
        password:hashPassword
    })
    //database m user create ho chuka hai.Ab next step hoga token create krna jo ki hoga jwt

}