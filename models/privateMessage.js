const mongoose = require('mongoose')

const privateMessageSchema = new mongoose.Schema({
    from_user: { type: String, required: true },
    to_user: { type: String, required: true },
    message: String,
    date_sent: { type: Date, default: Date.now}
});

module.exports = mongoose.model("Private_message", privateMessageSchema)