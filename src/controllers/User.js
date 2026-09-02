const User = require("../models/User")
const config =  require("../config/config")

const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken") //for creating a token this jwt requires "secret" 
const sessionModel = require("../models/Session") 
const crypto = require("crypto") // for hashing we require package crypto 
const sendEmail = require("../services/email.service")
const {generateOtp,getOtpHtml} = require("../utils/util")
const otpModel = require("../models/Otp")

//hum refreshToken ka hashing crypto se krte hai and passowrd ka bcrypt se krte hai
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
    
    const hashPassword = await bcrypt.hash(password,10)
    console.log(hashPassword)

    const user = await User.create({
        username,
        email,
        password:hashPassword
    })

    //otp
    const otp = generateOtp()
    const html = getOtpHtml(otp)

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex")
    
    await otpModel.create({
        email,
        user:user._id,
        otpHash
    })
    await sendEmail(email,"Otp Verification",`Your OTP Code is ${otp}`,html)

    //database m user create ho chuka hai.Ab next step hoga token create krna jo ki hoga jwt 
    /*jwt.sign(payload, secret, options)   
    Payload → Token ke andar jo data store karna hai (e.g. id, email)
    Secret → Token ko sign aur verify karne ke liye secret key
    Options → Extra settings, jaise expiresIn*/

    // const refreshToken = jwt.sign({
    //     id:user._id
    // },config.JWT_SECRET,//JWT Secret is a private key used to digitally sign and verify JWT tokens. It ensures that the token has not been tampered with and that it was issued by the trusted server.Secret ka kaam confidentiality dena nahi, balki integrity aur authenticity ensure karna hai:# Token server ne hi issue kiya hai.# Token beech me modify nahi hua.
    //     {
    //         expiresIn:"7d"
    //     }
    // )
    // // hashing refreshToken 
    // const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")
    // //creating session 
    // const session = await sessionModel.create({
    //     userId:user._id,
    //     refreshTokenHash,
    //     ip:req.ip,
    //     userAgent: req.headers["user-agent"]
    // })

    
    // const accessToken = jwt.sign(
    //     {
    //     id:user._id,
    //     sessionId:session._id
    //     }
    //     ,config.JWT_SECRET,//JWT Secret is a private key used to digitally sign and verify JWT tokens. It ensures that the token has not been tampered with and that it was issued by the trusted server.Secret ka kaam confidentiality dena nahi, balki integrity aur authenticity ensure karna hai:# Token server ne hi issue kiya hai.# Token beech me modify nahi hua.
    //     {
    //         expiresIn:"10m"
    //     }
    // )
    
    //saving refreshToken in cookie
    // res.cookie("refreshToken",refreshToken,{
    //     httpOnly:true,
    //     secure:true,
    //     sameSite:"strict",
    //     maxAge:7*24*60*60*1000
    // })
    res.status(201).json({
        message:"User registered successfully",
        user:{
            username:user.username,
            email:user.email,
            verified:user.verified
            
        }
    })
}

module.exports.verifyEmail = async (req,res)=>{
    const {email,otp} = req.body
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex")

    const otpDoc = await otpModel.findOne({
        email,otpHash
    })
    if(!otpDoc){
        return res.status(400).json({
            message:"Invalid OTP!"
        })
    }
    const user = await User.findByIdAndUpdate(otpDoc.user,{verified:true},{new: true}) 
    
    await otpModel.deleteMany({
        user:otpDoc.user
    })
    
    return res.status(200).json({
        message:"Email Verified successfully!!",
        user:{
            username:user.username,
            email:user.email,
            verified:user.verified
        }
    })
}

module.exports.loginUser = async (req,res)=>{
    const {email,password} = req.body

    const user = await User.findOne({email})

    if(!user){
        return res.status(401).json({
            message:"User not exists!!"
        })
    }
    if(!user.verified){
        return res.status(401).json({
            message:"User is not verified!!"
        })
    }
/*Password ko verify karna hai → bcrypt.compare() kyuki hash() haar baar new salt generate krta hai toh password match m dikkat ayegi
Password ko store karna hai → bcrypt.hash() */
    const isValidPassword = await bcrypt.compare(password,user.password)

    if(!isValidPassword){
        return res.status(401).json({
            message:"Invalid Email or Password"
        })
    }

    const refreshToken = jwt.sign({
        id:user._id
        },config.JWT_SECRET,
        {
            expiresIn:"7d"
        }
    )
    const refreshTokenHash = await crypto.createHash("sha256").update(refreshToken).digest("hex")

    const session = await sessionModel.create({
        userId:user._id,
        refreshTokenHash,
        ip:req.ip,
        userAgent:req.headers["user-agent"]
    })

    const accessToken = jwt.sign({
        id:user._id,
        sessionId:session._id
        },config.JWT_SECRET,
        {
            expiresIn:"10m"
        }
    )

    res.cookie("refreshToken",refreshToken,{
        httpOnly:true,
        secure:true,
        sameSite:"strict",
        maxAge:7*24*60*60*1000
    })

    res.status(200).json({
        message:"Logged In Successfully",
        user:{
            username:user.username,
            email:user.email
        },
        accessToken
    })
}

module.exports.refreshToken = async (req,res)=>{
    const refreshToken = req.cookies.refreshToken

    if(!refreshToken){
        return res.status(401).json({
            message:"Refresh token is not found"
        })
    }
    //ye check krne k liye khi logout toh nhi hogya hai agar logout hogya hoga toh refresh token invaid ho jayega
    const decode = jwt.verify(refreshToken,config.JWT_SECRET)
    console.log(decode)

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")
    
    const session  = await sessionModel.findOne({
        refreshTokenHash,
        revoked:false
    })
    
    if(!session){
        return res.status(401).json({
            message:"Invalid refresh token"
        })
    }

    const accessToken = jwt.sign({
        id:decode.id,
        sessionId: session._id
    },config.JWT_SECRET,
        {
            expiresIn:"10m"
        }
    )
    // refreshToken is also regenerated for security purposes as it is valid for long time  
    const newRefreshToken = jwt.sign({
        id:decode.id
    },config.JWT_SECRET,
        {
            expiresIn:"7d"
        }
    )

    const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex")
    session.refreshTokenHash = newRefreshTokenHash
    await session.save()

    res.cookie("refreshToken",newRefreshToken,{
        httpOnly:true,
        secure:true,
        sameSite:"strict",
        maxAge:7*24*60*60*1000
    })


    res.status(200).json({
        message:"Access token refreshed successfully",
        accessToken
    })

}

module.exports.user_auth = async(req,res)=>{
    const token = req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message:"Unauthorised!Token not find"
        })
    }
        const decode = jwt.verify(token,config.JWT_SECRET)
        const user = await User.findById(decode.id)
        res.status(200).json({
            message:"User Fetched",
            "user":{
                "username":user.username,
                "email":user.email
            }
        })
}

module.exports.logoutUser = async(req,res)=>{
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(400).json({
            message:"RefereshToken not found"
        })
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

    const session = await sessionModel.findOne({
        refreshTokenHash,
        revoked:false
    })

    if(!session){
        return res.status(400).json({
            message:"session not found"
        })
    }

    session.revoked = true;
    await session.save()

    res.clearCookie("refreshToken")
    res.status(200).json({
        message:"Logged out successfully"
    })


    
}

module.exports.logoutAll = async (req,res)=>{
    const refreshToken = req.cookies.refreshToken

    if(!refreshToken){
        return res.status(400).json({
            message:"Refresh Token not found!!"
        })
    }
    
    const decode = jwt.verify(refreshToken,config.JWT_SECRET)

    await sessionModel.updateMany({userId:decode.id,revoked:false},{revoked:true})
    res.clearCookie("refreshToken")

    res.status(200).json({
        message:"Logged out from all devices"
    })
}

