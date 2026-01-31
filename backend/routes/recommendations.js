const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/User');
const auth = require('../middleware/auth');
const cache = require('../utils/cache');

router.use(auth);

// Helper function to calculate issue score
const calculateScore = (issue, daysOld) => {
    const starScore = Math.min((issue.repository?.stargazers_count || 0) / 10000, 1) * 0.3;
    const ageScore = Math.max(0, (30 - daysOld) / 30) * 0.2;
    const commentScore = Math.max(0, (10 - (issue.comments || 0)) / 10) * 0.2;
    const labelBonus = issue.labels?.some(l =>
        typeof l === 'string' ? l.toLowerCase().includes('help wanted') : l.name?.toLowerCase().includes('help wanted')
    ) ? 0.3 : 0;

    return starScore + ageScore + commentScore + labelBonus;
};

// @route   GET /api/recommendations
// @desc    Get personalized issue recommendations
// @access  Private
router.get('/', async (req, res) => {
    try {
        // Check cache
        const cacheKey = `recommendations:${req.userId}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.status(200).json({
                success: true,
                data: cached
            });
        }

        // Get user preferences
        const user = await User.findById(req.userId);

        if (!user.preferredLanguages || user.preferredLanguages.length === 0) {
            return res.status(200).json({
                success: true,
                data: {
                    recommendations: [],
                    message: 'Please set your preferred languages in your profile to get personalized recommendations'
                }
            });
        }

        // Fetch issues for each preferred language
        const allIssues = [];
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        for (const language of user.preferredLanguages.slice(0, 3)) { // Limit to 3 languages to avoid rate limits
            try {
                const query = `is:issue is:open label:"good first issue" language:${language} created:>=${thirtyDaysAgo.toISOString().split('T')[0]}`;

                const response = await axios.get('https://api.github.com/search/issues', {
                    params: {
                        q: query,
                        sort: 'updated',
                        order: 'desc',
                        per_page: 20
                    },
                    headers: {
                        'Authorization': process.env.GITHUB_TOKEN ? `token ${process.env.GITHUB_TOKEN}` : undefined,
                        'Accept': 'application/vnd.github.v3+json',
                        'User-Agent': 'OpenSource-Compass'
                    }
                });

                // Enrich with repository data
                for (const issue of response.data.items) {
                    try {
                        const repoFullName = issue.repository_url.split('repos/')[1];
                        const repoResponse = await axios.get(`https://api.github.com/repos/${repoFullName}`, {
                            headers: {
                                'Authorization': process.env.GITHUB_TOKEN ? `token ${process.env.GITHUB_TOKEN}` : undefined,
                                'Accept': 'application/vnd.github.v3+json',
                                'User-Agent': 'OpenSource-Compass'
                            }
                        });

                        const createdDate = new Date(issue.created_at);
                        const daysOld = Math.floor((new Date() - createdDate) / (1000 * 60 * 60 * 24));

                        const enrichedIssue = {
                            id: issue.id,
                            number: issue.number,
                            title: issue.title,
                            repository: repoFullName.split('/').pop(),
                            repositoryFullName: repoFullName,
                            language: repoResponse.data.language,
                            html_url: issue.html_url,
                            repository_url: issue.repository_url.replace('api.github.com/repos', 'github.com'),
                            labels: issue.labels.map(l => l.name),
                            repositoryStars: repoResponse.data.stargazers_count,
                            commentCount: issue.comments,
                            createdDaysAgo: daysOld,
                            created_at: issue.created_at,
                            reason: `Matches your preferred language: ${language}`
                        };

                        enrichedIssue.score = calculateScore({
                            repository: { stargazers_count: enrichedIssue.repositoryStars },
                            comments: enrichedIssue.commentCount,
                            labels: enrichedIssue.labels
                        }, daysOld);

                        allIssues.push(enrichedIssue);
                    } catch (err) {
                        console.error('Error enriching issue:', err.message);
                    }
                }
            } catch (err) {
                console.error(`Error fetching issues for ${language}:`, err.message);
            }
        }

        // Sort by score and remove duplicates
        const uniqueIssues = Array.from(
            new Map(allIssues.map(issue => [issue.id, issue])).values()
        );

        const sortedIssues = uniqueIssues
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);

        const result = {
            recommendations: sortedIssues,
            generatedAt: new Date().toISOString(),
            basedOn: user.preferredLanguages
        };

        // Cache for 1 hour
        cache.set(cacheKey, result, 3600);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Recommendations error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating recommendations',
            error: error.message
        });
    }
});

module.exports = router;
