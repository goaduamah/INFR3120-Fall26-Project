const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const passport = require('passport');
const User = require('../models/User');

// Register a new user
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please fill in all fields'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email is already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: 'Account created successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Registration failed'
        });
    }
});

// Log in an existing user
router.post('/login', (req, res, next) => {
    passport.authenticate('local', (error, user) => {
        if (error) return next(error);

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        req.logIn(user, (error) => {
            if (error) return next(error);

            res.json({
                message: 'Login successful',
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email
                }
            });
        });
    })(req, res, next);
});

module.exports = router;