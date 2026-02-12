const mongoose = require('mongoose');

const groupMessageSchema = new mongoose.Schema({
    from_user: { type: String, required: true},
    room: { type: String, required: true},
    message: String,
    date_sent: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Group_message', groupMessageSchema);