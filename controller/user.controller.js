const bcrypt = require("bcryptjs");
const db = require("../config/db");
const { registerSchema, loginSchema } = require("../lib/validator");
const jwt = require("jsonwebtoken");
const { success } = require("zod");

const register = (req, res) => {
    const validatedRegister = registerSchema.safeParse(req.body);

    if (!validatedRegister.success) return res.status(400).json({ success: false, message: "INVALID CREDENTAILS" })

    const { name, email, password, role } = validatedRegister.data;
    const userRole = role || "contributor";

    db.get(
        "SELECT id FROM users WHERE email=?", [email], (err, user) => {
            if (err) return res.status(500).json({ success: false, message: err.message })
            if (user) return res.status(400).json({ success: false, message: "Contributor already registered!" });

            bcrypt.hash(password, 10, (err, hash) => {
                if (err) return res.status(400).json({ success: false, message: "Somthing Went Wrong in hash" });
                db.run(
                    "INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)", [name, email, hash, userRole], function (err) {
                        if (err) return res.status(500).json({ success: false, message: "Internal Server Error" });

                        const userData = {
                            id: this.lastID,
                            name,
                            email,
                            role
                        }

                        const token = jwt.sign({ id: userData.id, role: userData.role }, process.env.JWT_KEY, { expiresIn: "7d" });
                        res.cookie("token", token, {
                            httpOnly: true,
                            secure: false,
                            maxAge: 7 * 24 * 60 * 60 * 1000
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
}

const login = (req, res) => {
    const loginValidated = loginSchema.safeParse(req.body);

    if (!loginValidated.success) return res.status(400).json({ success: false, message: "Invalid credentials" });

    const { email, password } = loginValidated.data;

    db.get(
        "SELECT * FROM users WHERE email=? AND is_deleted=0", [email], (err, user) => {
            if (err) return res.status(500).json({ success: false, message: err.message })
            if (!user) return res.status(400).json({ success: false, message: "Invalid Credentials!" });

            bcrypt.compare(password, user.password, function (err, match) {
                if (err) return res.status(400).json({ success: false, message: err.message })
                if (!match) return res.status(400).json({ success: false, message: "password isn't match" })


                const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_KEY, { expiresIn: "7d" })
                res.cookie("token", token, {
                    httpOnly: true,
                    secure: false,
                    maxAge: 7 * 24 * 60 * 60 * 1000
                })
                res.status(201).json({
                    success: true,
                    message: "Contributor loggedIn!",
                    user
                })
            })
        }
    )

}



module.exports = {
    register,
    login
}