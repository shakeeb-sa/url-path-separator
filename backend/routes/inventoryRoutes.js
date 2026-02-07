const express = require('express');
const router = express.Router();
const UrlInventory = require('../models/UrlInventory');
const { protect } = require('../middleware/auth');

// @route   POST /api/inventory
// @desc    Save categorized URLs to the database
router.post('/', protect, async (req, res) => {
    const { items } = req.body; // Expecting [{url, categoryId}, ...]
    try {
        // Use bulkWrite for high performance with large URL lists
        const ops = items.map(item => ({
            updateOne: {
                filter: { userId: req.user._id, url: item.url },
                update: { $set: { categoryId: item.categoryId } },
                upsert: true
            }
        }));
        
        await UrlInventory.bulkWrite(ops);
        res.json({ message: "Inventory updated successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/inventory
// @desc    Get user's complete Master Inventory
router.get('/', protect, async (req, res) => {
    try {
        const data = await UrlInventory.find({ userId: req.user._id });
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;