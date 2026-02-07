const mongoose = require('mongoose');

const urlInventorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    url: { type: String, required: true },
    categoryId: { type: String, required: true }, // e.g., 'profile' or 'other'
    source: { type: String, default: 'manual' } // 'manual' or 'excel_upload'
}, { timestamps: true });

// Ensure a user doesn't save the same URL twice in the same category
urlInventorySchema.index({ userId: 1, url: 1 }, { unique: true });

module.exports = mongoose.model('UrlInventory', urlInventorySchema);