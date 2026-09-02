const express = require("express")
const authRouter = express.Router()

const userController = require("../controllers/User")

authRouter.post("/register",userController.registerUser)
authRouter.post("/login",userController.loginUser)
authRouter.get("/refreshToken",userController.refreshToken)
authRouter.get("/user_auth",userController.user_auth)
authRouter.get("/logout",userController.logoutUser)
authRouter.get("/logoutAll",userController.logoutAll)
authRouter.post("/verify_email",userController.verifyEmail)

module.exports = authRouter
