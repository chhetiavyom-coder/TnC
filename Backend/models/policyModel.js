const mongoose = require("mongoose");

const policySchema = new mongoose.Schema({
    company: String,
    url: String,
    rawText:String,
    user:String,
    createdAt: {
        type: Date,
        default: Date.now
    }
    
});

module.exports = mongoose.model("Policy", policySchema);