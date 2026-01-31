const express = require('express');
const router = express.Router();
const BookmarkedIssue = require('../models/BookmarkedIssue');
const auth = require('../middleware/auth');
const cache = require('../utils/cache');

router.use(auth);

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', async (req, res) => {
    try {
        // Check cache
        const cacheKey = `dashboard:${req.userId}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.status(200).json({
                success: true,
                data: cached
            });
        }

        // Get total bookmarks
        const totalBookmarks = await BookmarkedIssue.countDocuments({ userId: req.userId });

        // Get status breakdown
        const statusBreakdown = await BookmarkedIssue.aggregate([
            { $match: { userId: req.userId } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        const statusObj = {
            saved: 0,
            working: 0,
            pr_submitted: 0,
            completed: 0
        };

        statusBreakdown.forEach(item => {
            statusObj[item._id] = item.count;
        });

        // Get language distribution
        const languageDistribution = await BookmarkedIssue.aggregate([
            { $match: { userId: req.userId, language: { $ne: null } } },
            { $group: { _id: '$language', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        const languages = languageDistribution.map(item => ({
            language: item._id,
            count: item.count
        }));

        // Get recent activity
        const recentActivity = await BookmarkedIssue.find({ userId: req.userId })
            .sort({ lastUpdated: -1 })
            .limit(5)
            .select('title status lastUpdated repositoryName issueUrl');

        // Calculate contribution streak
        const allBookmarks = await BookmarkedIssue.find({ userId: req.userId })
            .sort({ bookmarkedAt: 1 })
            .select('bookmarkedAt lastUpdated status');

        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;
        let lastDate = null;

        // Simple streak calculation based on activity dates
        const activityDates = new Set();
        allBookmarks.forEach(bookmark => {
            const bookmarkedDate = new Date(bookmark.bookmarkedAt).toDateString();
            const updatedDate = new Date(bookmark.lastUpdated).toDateString();
            activityDates.add(bookmarkedDate);
            activityDates.add(updatedDate);
        });

        const sortedDates = Array.from(activityDates)
            .map(d => new Date(d))
            .sort((a, b) => b - a);

        for (let i = 0; i < sortedDates.length; i++) {
            if (i === 0) {
                tempStreak = 1;
                const daysDiff = Math.floor((new Date() - sortedDates[i]) / (1000 * 60 * 60 * 24));
                if (daysDiff <= 1) currentStreak = 1;
            } else {
                const daysDiff = Math.floor((sortedDates[i - 1] - sortedDates[i]) / (1000 * 60 * 60 * 24));
                if (daysDiff === 1) {
                    tempStreak++;
                    if (i === 1 || (i > 1 && currentStreak > 0)) currentStreak++;
                } else {
                    longestStreak = Math.max(longestStreak, tempStreak);
                    tempStreak = 1;
                }
            }
        }

        longestStreak = Math.max(longestStreak, tempStreak, currentStreak);

        const stats = {
            summary: {
                totalBookmarks,
                statusBreakdown: statusObj
            },
            languageDistribution: languages,
            recentActivity,
            contributionStreak: {
                current: currentStreak,
                longest: longestStreak
            }
        };

        // Cache for 10 minutes
        cache.set(cacheKey, stats, 600);

        res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard statistics'
        });
    }
});

module.exports = router;
