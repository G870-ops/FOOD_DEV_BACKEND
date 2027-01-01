import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

// Create JWT Token
const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET);
}

// Login User
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.json({ success: false, message: "Please enter both email and password" });
        }
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "No account found with this email" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.json({ success: false, message: "Incorrect password. Please try again." });
        }

        const token = createToken(user._id);
        res.json({ success: true, token, user: { name: user.name, email: user.email, favorites: user.favorites || [] } });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error logging in. Please try again." });
    }
}

// 1-Click Demo Login
const demoLoginUser = async (req, res) => {
    try {
        const demoEmail = "demo@quickbite.com";
        let user = await userModel.findOne({ email: demoEmail });
        if (!user) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash("QuickBite@Demo123", salt);
            user = await userModel.create({
                name: "Demo User",
                email: demoEmail,
                password: hashedPassword,
                cartData: {},
                favorites: []
            });
        } else if (user.name === "HR Demo User") {
            user.name = "Demo User";
            await user.save();
        }
        const token = createToken(user._id);
        res.json({
            success: true,
            token,
            user: { name: user.name, email: user.email, favorites: user.favorites || [] }
        });
    } catch (error) {
        console.log("Demo login error:", error);
        res.json({ success: false, message: "Demo login temporarily unavailable" });
    }
}

// Register User
const registerUser = async (req, res) => { 
    const { name, password, email } = req.body;
    try {
        // Checking if user already exists
        const exists = await userModel.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: "User already exists" });
        }

        // Validating email format & strong password
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password (min 8 characters)" });
        }

        // Hashing user password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name: name,
            email: email,
            password: hashedPassword 
        });

        const user = await newUser.save();
        const token = createToken(user._id); 
        res.json({ success: true, token, user: { name: user.name, email: user.email, favorites: user.favorites || [] } });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error registering user" });
    }
}

// Get User Profile
const getUserProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.body.userId).select("-password");
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }
        res.json({ success: true, user });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error fetching profile" });
    }
};

// Toggle Favorite Dish
const toggleFavorite = async (req, res) => {
    try {
        const { userId, foodId } = req.body;
        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }
        const favs = user.favorites || [];
        const exists = favs.includes(foodId);
        const updatedFavs = exists ? favs.filter(id => id !== foodId) : [...favs, foodId];
        user.favorites = updatedFavs;
        await user.save();
        res.json({ success: true, favorites: updatedFavs });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error updating favorites" });
    }
};

// Admin Login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const validEmail = process.env.ADMIN_EMAIL || "admin@quickbite.com";
        const validPassword = process.env.ADMIN_PASSWORD || "QuickBite@Admin123";

        if (!email || !password) {
            return res.json({ success: false, message: "Please enter admin email and password" });
        }

        if (email !== validEmail || password !== validPassword) {
            return res.json({ success: false, message: "Invalid admin credentials" });
        }

        const token = jwt.sign({ role: "admin", email }, process.env.JWT_SECRET, { expiresIn: "7d" });
        res.json({ success: true, token, admin: { email, name: "QuickBite Admin" } });
    } catch (error) {
        console.log("Admin login error:", error);
        res.json({ success: false, message: "Error logging in as admin" });
    }
};

export { loginUser, demoLoginUser, adminLogin, registerUser, getUserProfile, toggleFavorite }