const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    firstName: String,
    lastName: String,
    password: {type: String, required: true},
    createOn: {type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);