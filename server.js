const app = require("./src/app.js") 
const connectDB = require("./src/config/database.js")

connectDB()

app.listen(3000,()=>{
    console.log("App is listening at 3000")
})


  