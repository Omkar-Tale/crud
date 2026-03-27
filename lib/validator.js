const {z} = require("zod");

exports.registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(3).max(10)
})

exports.loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(3).max(10)
})