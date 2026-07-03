const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const logError = (msg) => {
    const logPath = path.join(__dirname, '../debug.log');
    fs.appendFileSync(logPath, `${new Date().toISOString()} - ${msg}\n`);
};

// Register User
exports.register = async (req, res) => {
    try {
        const { name, email, password, gender } = req.body;

        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        user = new User({
            name,
            email,
            password: hashedPassword,
            gender
        });

        await user.save();
        
        const payload = { userId: user._id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({ 
            token, 
            user: { id: user._id, name: user.name, email: user.email, gender: user.gender },
            message: "User registered successfully" 
        });
    } catch (err) {
        logError(`Error in authController: ${err.message}\n${err.stack}`);
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
};

// Login User
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        // Generate JWT
        const payload = { userId: user._id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({ token, user: { id: user._id, name: user.name, email: user.email, gender: user.gender } });
    } catch (err) {
        logError(`Error in authController: ${err.message}\n${err.stack}`);
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
};
