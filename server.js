const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const productSchema = new mongoose.Schema({
    name: String,
    category: String,
    price: Number,
    discount: String,
    image: String
});

const Product = mongoose.model("Product", productSchema);
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    }
});

const User = mongoose.model("User", userSchema);
const app = express();
app.use(express.static(path.join(__dirname, "..")));

const PORT = 5000;
app.use(express.json());
mongoose.connect("mongodb://127.0.0.1:27017/myntra")
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error);
    });
app.get("/", (req, res) => {
    res.send("Myntra Backend is Running!");
});
app.post("/api/signup", async (req, res) => {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Signup successful",
            userId: user._id
        });

    } catch (error) {

        console.log("Signup error:", error);

        res.status(500).json({
            message: "Signup failed"
        });

    }

});
app.post("/api/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect =
            await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email
            },
            "MYNTRA_SECRET_KEY",
            {
                expiresIn: "1h"
            }
        );

        res.json({
            message: "Login successful",
            token: token
        });

    } catch (error) {

        console.log("Login error:", error);

        res.status(500).json({
            message: "Login failed"
        });

    }

});

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
});

process.on("exit", () => {
    console.log("Server process exited!");
});
app.get("/api/products", async (req, res) => {

    try {

        const category = req.query.category;

        let products;

        if (category) {

            products = await Product.find({
                category: {
                    $regex: new RegExp(`^${category}$`, "i")
                }
            });

        } else {

            products = await Product.find();

        }

        res.json(products);

    } catch (error) {

        console.log("Products fetch error:", error);

        res.status(500).json({
            message: "Products fetch nahi ho paaye"
        });

    }

});