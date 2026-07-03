const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper to generate JWT
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// ─── GOOGLE Strategy ───────────────────────────────────────────
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails[0].value;
        let user = await User.findOne({ email });
        
        if (!user) {
            // Create new user from Google profile
            user = await User.create({
                name: profile.displayName,
                email,
                password: 'GOOGLE_OAUTH_NO_PASSWORD',
                googleId: profile.id
            });
        }
        
        const token = generateToken(user._id);
        return done(null, { token, user });
    } catch (err) {
        return done(err, null);
    }
}));

// ─── GITHUB Strategy ───────────────────────────────────────────
passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: '/api/auth/github/callback',
    scope: ['user:email']
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails?.[0]?.value || `${profile.username}@github.com`;
        let user = await User.findOne({ email });

        if (!user) {
            user = await User.create({
                name: profile.displayName || profile.username,
                email,
                password: 'GITHUB_OAUTH_NO_PASSWORD',
                githubId: profile.id
            });
        }
        
        const token = generateToken(user._id);
        return done(null, { token, user });
    } catch (err) {
        return done(err, null);
    }
}));

passport.serializeUser((data, done) => done(null, data));
passport.deserializeUser((data, done) => done(null, data));

module.exports = passport;
