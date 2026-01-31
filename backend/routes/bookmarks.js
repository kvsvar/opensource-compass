const express = require('express');
const router = express.Router();
const BookmarkedIssue = require('../models/BookmarkedIssue');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// @route   POST /api/bookmarks
// @desc    Bookmark an issue
// @access  Private
router.post('/', async (req, res) => {
    try {
        const {
            githubIssueId,
            issueNumber,
            title,
            repositoryName,
            repositoryFullName,
            repositoryUrl,
            issueUrl,
            labels,
            language,
            repositoryStars,
            commentCount,
            createdAt
        } = req.body;

        // Validate required fields
        if (!githubIssueId || !title || !repositoryName || !repositoryFullName || !issueUrl) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Check if already bookmarked
        const existing = await BookmarkedIssue.findOne({
            userId: req.userId,
            githubIssueId
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'Issue already bookmarked'
            });
        }

        // Create bookmark
        const bookmark = new BookmarkedIssue({
            userId: req.userId,
            githubIssueId,
            issueNumber,
            title,
            repositoryName,
            repositoryFullName,
            repositoryUrl,
            issueUrl,
            labels: labels || [],
            language,
            repositoryStars: repositoryStars || 0,
            commentCount: commentCount || 0,
            createdAt: createdAt || new Date()
        });

        await bookmark.save();

        res.status(201).json({
            success: true,
            message: 'Issue bookmarked successfully',
            bookmark: {
                id: bookmark._id,
                userId: bookmark.userId,
                title: bookmark.title,
                status: bookmark.status,
                bookmarkedAt: bookmark.bookmarkedAt
            }
        });
    } catch (error) {
        console.error('Bookmark creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while bookmarking issue'
        });
    }
});

// @route   GET /api/bookmarks
// @desc    Get all bookmarks for user
// @access  Private
router.get('/', async (req, res) => {
    try {
        const { status, language, page = 1, limit = 20 } = req.query;

        // Build query
        const query = { userId: req.userId };
        if (status) query.status = status;
        if (language) query.language = language;

        const pageNum = parseInt(page) || 1;
        const limitNum = Math.min(parseInt(limit) || 20, 100);
        const skip = (pageNum - 1) * limitNum;

        // Get bookmarks
        const bookmarks = await BookmarkedIssue.find(query)
            .sort({ bookmarkedAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await BookmarkedIssue.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                bookmarks,
                total,
                page: pageNum,
                totalPages: Math.ceil(total / limitNum)
            }
        });
    } catch (error) {
        console.error('Get bookmarks error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching bookmarks'
        });
    }
});

// @route   PATCH /api/bookmarks/:id
// @desc    Update bookmark status
// @access  Private
router.patch('/:id', async (req, res) => {
    try {
        const { status } = req.body;

        // Validate status
        if (!['saved', 'working', 'pr_submitted', 'completed'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status value'
            });
        }

        // Find and update bookmark
        const bookmark = await BookmarkedIssue.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!bookmark) {
            return res.status(404).json({
                success: false,
                message: 'Bookmark not found'
            });
        }

        bookmark.status = status;
        bookmark.lastUpdated = new Date();
        await bookmark.save();

        res.status(200).json({
            success: true,
            message: 'Bookmark updated successfully',
            bookmark: {
                id: bookmark._id,
                status: bookmark.status,
                lastUpdated: bookmark.lastUpdated
            }
        });
    } catch (error) {
        console.error('Update bookmark error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating bookmark'
        });
    }
});

// @route   DELETE /api/bookmarks/:id
// @desc    Delete a bookmark
// @access  Private
router.delete('/:id', async (req, res) => {
    try {
        const bookmark = await BookmarkedIssue.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!bookmark) {
            return res.status(404).json({
                success: false,
                message: 'Bookmark not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Bookmark removed successfully'
        });
    } catch (error) {
        console.error('Delete bookmark error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting bookmark'
        });
    }
});

module.exports = router;
