import { useState, useEffect } from 'react';
import api from '@/lib/api';
import IssueCard from '@/components/IssueCard';
import { Button } from '@/components/ui/Button';
import { RefreshCw, Sparkles } from 'lucide-react';

export default function Recommendations() {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [basedOn, setBasedOn] = useState([]);
    const [bookmarkedIds, setBookmarkedIds] = useState(new Set());

    const fetchRecommendations = async () => {
        setLoading(true);
        try {
            const response = await api.get('/recommendations');
            setRecommendations(response.data.data.recommendations || []);
            setBasedOn(response.data.data.basedOn || []);

            // Fetch bookmarks
            const bookmarksResponse = await api.get('/bookmarks');
            const bookmarked = new Set(
                bookmarksResponse.data.data.bookmarks.map(b => b.githubIssueId)
            );
            setBookmarkedIds(bookmarked);
        } catch (error) {
            console.error('Error fetching recommendations:', error);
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
                repositoryName: issue.repository,
                repositoryFullName: issue.repositoryFullName,
                repositoryUrl: issue.repository_url,
                issueUrl: issue.html_url,
                labels: issue.labels,
                language: issue.language,
                repositoryStars: issue.repositoryStars,
                commentCount: issue.commentCount,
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
        fetchRecommendations();
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8 flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-8 w-8 text-primary" />
                        <h1 className="text-3xl font-bold">Personalized Recommendations</h1>
                    </div>
                    <p className="text-muted-foreground">
                        Issues tailored to your skills and interests
                    </p>
                    {basedOn.length > 0 && (
                        <p className="text-sm text-muted-foreground mt-2">
                            Based on your preferred languages: <span className="font-medium">{basedOn.join(', ')}</span>
                        </p>
                    )}
                </div>
                <Button onClick={fetchRecommendations} variant="outline" disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {loading ? (
                <div className="text-center py-12">
                    <p className="text-lg text-muted-foreground">Generating recommendations...</p>
                </div>
            ) : recommendations.length === 0 ? (
                <div className="text-center py-12 bg-card border rounded-lg">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-lg font-medium mb-2">No recommendations available</p>
                    <p className="text-muted-foreground mb-4">
                        Set your preferred languages in your profile to get personalized recommendations
                    </p>
                    <Button onClick={() => window.location.href = '/profile'}>
                        Update Profile
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendations.map((issue) => (
                        <div key={issue.id} className="relative">
                            {issue.score && (
                                <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full z-10">
                                    {Math.round(issue.score * 100)}% Match
                                </div>
                            )}
                            <IssueCard
                                issue={issue}
                                onBookmark={handleBookmark}
                                isBookmarked={bookmarkedIds.has(issue.id)}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
