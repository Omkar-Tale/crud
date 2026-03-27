const bcrypt = require("bcryptjs");
const db = require("../config/db");
const { registerSchema } = require("../lib/validator");
const  jwt  = require("jsonwebtoken");

const register = (req, res)=>{
    try {
        const validatedRegister = registerSchema.safeParse(req.body);
    
        if(!validatedRegister.success) return res.status(400).json({success: false, message: "INVALID CREDENTAILS"})
    
        const {name, email, password, role} = validatedRegister.data;
        const userRole = role || "contributor";
    
        db.get(
            "SELECT id FROM users WHERE email=?",[email],(err, user)=>{
                if(err) return res.status(500).json({success: false, message: err.message})
                if(user) return res.status(400).json({success: false, message:"Contributor already registered!"});
                
                bcrypt.hash(password, 10, (err, hash)=>{
                    if(err) return res.status(400).json({success: false, message:"Somthing Went Wrong in hash"});
                    db.run(
                    "INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)", [name, email, hash, userRole], function(err){
                        if(err) return res.status(500).json({success: false, message:"Internal Server Error"});
    
                        const userData = {
                            id: this.lastID,
                            name,
                            email,
                            role
                        }
    
                        const token = jwt.sign({id: userData.id, role: userData.role}, process.env.JWT_KEY, {expiresIn: "7d"});
                        res.cookie("token", token, {
                            httpOnly: true,
                            secure: false,
                            maxAge: 7*24*60*60*1000
                        })
                        res.status(201).json({
                            success: true,
                            message: "Contributor Registered!",
                            userData
                        })
                    }
                )
                });
            },
        )
    } catch (error) {
        console.log(error.message)
    }
}

module.exports={
    register
}