const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose=require("mongoose")
const { errorHandler } = require("./middleware/errorMiddleware");
const app = express();
app.use(express.json());
app.use(cors());
dotenv.config();

const url=process.env.MONGO_URI;
const PORT = process.env.PORT || 5000;

mongoose.connect(url).then((res)=>{
    console.log("Sucessful connection");
    app.listen(PORT,()=>console.log("Listening to port..."))
}).catch((err)=>console.log(err.message))

app.use("/contestantApi", require("./routes/contestantRoutes"));
app.use("/adminApi", require("./routes/adminRoutes"));
app.use('/leaderboardApi',require('./routes/leaderBoard'))

app.use(errorHandler);


