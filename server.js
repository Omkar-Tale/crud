const express = require("express");
require("dotenv").config()
const db = require("./config/db.js")
const cookieParser = require("cookie-parser");
const userRouter = require("./routes/user.route.js");

const app = express();
app.use(express.json()) 

const PORT = process.env.PORT || 3000;

app.get("/", (req, res)=>{
    res.send("Express");
});

app.use("/auth", userRouter)

app.listen(PORT, ()=>{
    console.log(`http://localhost:${PORT}`);
});
