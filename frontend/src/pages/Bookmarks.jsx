import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Star, MessageSquare, ExternalLink, Trash2 } from 'lucide-react';

const STATUS_OPTIONS = ['saved', 'working', 'pr_submitted', 'completed'];
const STATUS_LABELS = {
    saved: 'Saved',
    working: 'Working',
    pr_submitted: 'PR Submitted',
    completed: 'Completed'
};

export default function Bookmarks() {
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');

    const fetchBookmarks = async () => {
        setLoading(true);
        try {
            const params = activeTab !== 'all' ? { status: activeTab } : {};
            const response = await api.get('/bookmarks', { params });
            setBookmarks(response.data.data.bookmarks);
        } catch (error) {
            console.error('Error fetching bookmarks:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookmarks();
    }, [activeTab]);

    const handleStatusChange = async (bookmarkId, newStatus) => {
        try {
            await api.patch(`/bookmarks/${bookmarkId}`, { status: newStatus });
            fetchBookmarks();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleDelete = async (bookmarkId) => {
        if (!confirm('Are you sure you want to remove this bookmark?')) return;

        try {
            await api.delete(`/bookmarks/${bookmarkId}`);
            setBookmarks(bookmarks.filter(b => b._id !== bookmarkId));
        } catch (error) {
            console.error('Error deleting bookmark:', error);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">My Bookmarks</h1>
                <p className="text-muted-foreground">
                    Track and manage your saved issues
                </p>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 mb-6 border-b">
                <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 font-medium ${activeTab === 'all'
                            ? 'border-b-2 border-primary text-primary'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                >
                    All
                </button>
                {STATUS_OPTIONS.map(status => (
                    <button
                        key={status}
                        onClick={() => setActiveTab(status)}
                        className={`px-4 py-2 font-medium ${activeTab === status
                                ? 'border-b-2 border-primary text-primary'
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        {STATUS_LABELS[status]}
                    </button>
                ))}
            </div>

            {/* Bookmarks List */}
            {loading ? (
                <div className="text-center py-12">
                    <p className="text-lg text-muted-foreground">Loading bookmarks...</p>
                </div>
            ) : bookmarks.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-lg text-muted-foreground">No bookmarks found.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookmarks.map((bookmark) => (
                        <Card key={bookmark._id}>
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold mb-2">{bookmark.title}</h3>

                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {bookmark.labels.slice(0, 3).map((label, idx) => (
                                                <Badge key={idx} variant="secondary" className="text-xs">
                                                    {label}
                                                </Badge>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                                            <span className="font-medium">{bookmark.repositoryName}</span>
                                            {bookmark.language && (
                                                <>
                                                    <span>•</span>
                                                    <span>{bookmark.language}</span>
                                                </>
                                            )}
                                            <span>•</span>
                                            <div className="flex items-center gap-1">
                                                <Star className="h-4 w-4" />
                                                <span>{bookmark.repositoryStars}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <MessageSquare className="h-4 w-4" />
                                                <span>{bookmark.commentCount}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <select
                                                value={bookmark.status}
                                                onChange={(e) => handleStatusChange(bookmark._id, e.target.value)}
                                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                                            >
                                                {STATUS_OPTIONS.map(status => (
                                                    <option key={status} value={status}>
                                                        {STATUS_LABELS[status]}
                                                    </option>
                                                ))}
                                            </select>

                                            <a
                                                href={bookmark.issueUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Button variant="outline" size="sm">
                                                    <ExternalLink className="h-4 w-4 mr-2" />
                                                    View on GitHub
                                                </Button>
                                            </a>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(bookmark._id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
