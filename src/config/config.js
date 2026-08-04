const dotenv = require("dotenv")

dotenv.config();//for accessing all the variables of .env file

if(!process.env.MONGO_URI){
    throw new Error("MONGO_URI is not defined in environment variables")
}

const config = {
    MONGO_URI:process.env.MONGO_URI
}
module.exports = config
