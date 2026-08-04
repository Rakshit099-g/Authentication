const express = require("express")
const authRouter = express.Router()

const userController = require("../controllers/User")

authRouter.post("/register",userController.registerUser)

module.exports = authRouter
