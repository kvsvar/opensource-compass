const express = require('express');
const router = express.Router();
const axios = require('axios');
const cache = require('../utils/cache');

// @route   GET /api/issues/search
// @desc    Search GitHub issues
// @access  Public
router.get('/search', async (req, res) => {
    try {
        const {
            q = '',
            language = '',
            label = 'good first issue',
            sort = 'updated',
            order = 'desc',
            page = 1,
            per_page = 20
        } = req.query;

        // Validate pagination
        const perPage = Math.min(parseInt(per_page) || 20, 100);
        const pageNum = parseInt(page) || 1;

        // Build query string
        let query = 'is:issue is:open';

        if (q) query += ` ${q}`;
        if (language) query += ` language:${language}`;
        if (label) query += ` label:"${label}"`;

        // Check cache
        const cacheKey = `search:${JSON.stringify({ query, sort, order, page: pageNum, per_page: perPage })}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.status(200).json({
                success: true,
                data: cached,
                cached: true
            });
        }

        // Make GitHub API request
        const response = await axios.get('https://api.github.com/search/issues', {
            params: {
                q: query,
                sort,
                order,
                page: pageNum,
                per_page: perPage
            },
            headers: {
                'Authorization': process.env.GITHUB_TOKEN ? `token ${process.env.GITHUB_TOKEN}` : undefined,
                'Accept': 'application/vnd.github.v3+json',
                'User-Agent': 'OpenSource-Compass'
            }
        });

        // Transform response
        const items = response.data.items.map(issue => ({
            id: issue.id,
            number: issue.number,
            title: issue.title,
            repository: {
                name: issue.repository_url.split('/').pop(),
                full_name: issue.repository_url.split('repos/')[1],
                html_url: issue.repository_url.replace('api.github.com/repos', 'github.com'),
                stargazers_count: 0, // Note: Basic search doesn't include stars
                language: null
            },
            html_url: issue.html_url,
            labels: issue.labels.map(l => l.name),
            state: issue.state,
            comments: issue.comments,
            created_at: issue.created_at,
            updated_at: issue.updated_at,
            body: issue.body
        }));

        // Fetch repository details for each issue (to get stars and language)
        const enrichedItems = await Promise.all(
            items.map(async (issue) => {
                try {
                    const repoResponse = await axios.get(`https://api.github.com/repos/${issue.repository.full_name}`, {
                        headers: {
                            'Authorization': process.env.GITHUB_TOKEN ? `token ${process.env.GITHUB_TOKEN}` : undefined,
                            'Accept': 'application/vnd.github.v3+json',
                            'User-Agent': 'OpenSource-Compass'
                        }
                    });

                    issue.repository.stargazers_count = repoResponse.data.stargazers_count;
                    issue.repository.language = repoResponse.data.language;
                } catch (err) {
                    console.error(`Error fetching repo details for ${issue.repository.full_name}:`, err.message);
                }
                return issue;
            })
        );

        const result = {
            total_count: response.data.total_count,
            items: enrichedItems,
            pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(response.data.total_count / perPage),
                hasNext: pageNum < Math.ceil(response.data.total_count / perPage),
                hasPrev: pageNum > 1
            }
        };

        // Cache results for 5 minutes
        cache.set(cacheKey, result, 300);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('GitHub API error:', error.message);

        // Handle rate limiting
        if (error.response?.status === 403) {
            const resetTime = error.response.headers['x-ratelimit-reset'];
            return res.status(403).json({
                success: false,
                message: 'GitHub API rate limit exceeded. Please try again later.',
                resetTime: resetTime ? new Date(resetTime * 1000).toISOString() : null
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error fetching GitHub issues',
            error: error.message
        });
    }
});

module.exports = router;
