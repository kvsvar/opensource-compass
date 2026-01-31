const mongoose = require('mongoose');

const BookmarkedIssueSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    githubIssueId: {
        type: Number,
        required: true
    },
    issueNumber: {
        type: Number,
        required: true
    },
    title: {
        type: String,
        required: true,
        maxlength: 300
    },
    repositoryName: {
        type: String,
        required: true
    },
    repositoryFullName: {
        type: String,
        required: true
    },
    repositoryUrl: {
        type: String,
        required: true
    },
    issueUrl: {
        type: String,
        required: true
    },
    labels: [{
        type: String
    }],
    language: {
        type: String
    },
    state: {
        type: String,
        enum: ['open', 'closed'],
        default: 'open'
    },
    status: {
        type: String,
        enum: ['saved', 'working', 'pr_submitted', 'completed'],
        default: 'saved',
        index: true
    },
    repositoryStars: {
        type: Number,
        default: 0
    },
    commentCount: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date
    },
    bookmarkedAt: {
        type: Date,
        default: Date.now
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Compound index for preventing duplicates
BookmarkedIssueSchema.index({ userId: 1, githubIssueId: 1 }, { unique: true });

module.exports = mongoose.model('BookmarkedIssue', BookmarkedIssueSchema);
