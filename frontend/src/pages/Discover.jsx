import { useState, useEffect } from 'react';
import api from '@/lib/api';
import IssueCard from '@/components/IssueCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Search, Filter } from 'lucide-react';

const LANGUAGES = [
    'All', 'JavaScript', 'Python', 'Java', 'TypeScript', 'Go',
    'Rust', 'C++', 'Ruby', 'PHP', 'Swift', 'Kotlin'
];

const LABELS = ['good first issue', 'help wanted', 'bug', 'enhancement', 'documentation'];

export default function Discover() {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [language, setLanguage] = useState('All');
    const [label, setLabel] = useState('good first issue');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
    const [error, setError] = useState(null);

    const fetchIssues = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                q: searchQuery,
                language: language === 'All' ? '' : language,
                label,
                page,
                per_page: 20,
            };

            const response = await api.get('/issues/search', { params });
            setIssues(response.data.data.items || []);
            setTotalPages(response.data.data.pagination?.totalPages || 1);

            // Fetch bookmarks to check which issues are already bookmarked
            try {
                const bookmarksResponse = await api.get('/bookmarks');
                const bookmarked = new Set(
                    bookmarksResponse.data.data.bookmarks.map(b => b.githubIssueId)
                );
                setBookmarkedIds(bookmarked);
            } catch (bookmarkError) {
                console.error('Error fetching bookmarks:', bookmarkError);
                // Continue even if bookmarks fail
            }
        } catch (error) {
            console.error('Error fetching issues:', error);
            setError(error.response?.data?.message || 'Failed to fetch issues. Please try again.');
            setIssues([]);
        } finally {
            setLoading(false);
        }
    };

    const handleBookmark = async (issue) => {
        try {
            const bookmarkData = {
                githubIssueId: issue.id,
                issueNumber: issue.number,
                title: issue.title,
                repositoryName: issue.repository.name,
                repositoryFullName: issue.repository.full_name,
                repositoryUrl: issue.repository.html_url,
                issueUrl: issue.html_url,
                labels: issue.labels,
                language: issue.repository.language,
                repositoryStars: issue.repository.stargazers_count,
                commentCount: issue.comments,
                createdAt: issue.created_at,
            };

            await api.post('/bookmarks', bookmarkData);
            setBookmarkedIds(prev => new Set([...prev, issue.id]));
        } catch (error) {
            if (error.response?.status !== 409) {
                console.error('Error bookmarking issue:', error);
            }
        }
    };

    useEffect(() => {
        fetchIssues();
    }, [page, language, label]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchIssues();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Discover Open Source Issues</h1>
                <p className="text-muted-foreground">
                    Find beginner-friendly issues to start your open source journey
                </p>
            </div>

            {/* Search and Filters */}
            <div className="bg-card border rounded-lg p-6 mb-8">
                <form onSubmit={handleSearch} className="mb-4">
                    <div className="flex gap-2">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search issues..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Button type="submit">Search</Button>
                    </div>
                </form>

                <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[200px]">
                        <label className="text-sm font-medium mb-2 block">Language</label>
                        <select
                            value={language}
                            onChange={(e) => {
                                setLanguage(e.target.value);
                                setPage(1);
                            }}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            {LANGUAGES.map(lang => (
                                <option key={lang} value={lang}>{lang}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex-1 min-w-[200px]">
                        <label className="text-sm font-medium mb-2 block">Label</label>
                        <select
                            value={label}
                            onChange={(e) => {
                                setLabel(e.target.value);
                                setPage(1);
                            }}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            {LABELS.map(lbl => (
                                <option key={lbl} value={lbl}>{lbl}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Issues Grid */}
            {error ? (
                <div className="text-center py-12">
                    <p className="text-lg text-destructive mb-4">{error}</p>
                    <Button onClick={() => fetchIssues()}>Try Again</Button>
                </div>
            ) : loading ? (
                <div className="text-center py-12">
                    <p className="text-lg text-muted-foreground">Loading issues...</p>
                </div>
            ) : issues.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-lg text-muted-foreground">No issues found. Try adjusting your filters.</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        {issues.map((issue) => (
                            <IssueCard
                                key={issue.id}
                                issue={issue}
                                onBookmark={handleBookmark}
                                isBookmarked={bookmarkedIds.has(issue.id)}
                            />
                        ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex justify-center gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                            >
                                Previous
                            </Button>
                            <div className="flex items-center px-4">
                                Page {page} of {totalPages}
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
