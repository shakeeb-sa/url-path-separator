const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Brilliant Feature: Every user has their own set of custom rules
    customCategories: [{
        id: String,
        label: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);