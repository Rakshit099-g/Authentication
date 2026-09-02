// app.js contains Express application configuration (middlewares, routes, error handlers), 
// while server.js is responsible for bootstrapping the application (loading environment, connecting the database, and starting the HTTP server)

const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const app = express()
const cookieParser = require("cookie-parser")

const authRouter = require("./routes/auth.routes")

app.use(express.json());// JSON data ke liye
app.use(express.urlencoded({ extended: true })); // Form data ke liye
app.use(morgan("dev"))//Morgan is an HTTP request logging middleware for Express. It logs information such as the request method, URL, status code, response time, and response size, which helps in debugging, monitoring, and troubleshooting applications.
app.use(cookieParser())
app.use("/api/auth",authRouter)

module.exports = app;
