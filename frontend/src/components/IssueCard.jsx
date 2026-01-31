import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Star, MessageSquare, ExternalLink, Bookmark, BookmarkCheck } from 'lucide-react';

export default function IssueCard({ issue, onBookmark, isBookmarked = false }) {
    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                            {issue.title}
                        </h3>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {issue.labels?.slice(0, 3).map((label, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                    {typeof label === 'string' ? label : label.name}
                                </Badge>
                            ))}
                        </div>
                    </div>
                    {onBookmark && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onBookmark(issue)}
                            className="ml-2"
                        >
                            {isBookmarked ? (
                                <BookmarkCheck className="h-5 w-5 fill-current" />
                            ) : (
                                <Bookmark className="h-5 w-5" />
                            )}
                        </Button>
                    )}
                </div>

                <div className="space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground">
                        <span className="font-medium">
                            {issue.repository?.full_name || issue.repository?.name || issue.repositoryFullName || issue.repositoryName}
                        </span>
                        {(issue.language || issue.repository?.language) && (
                            <>
                                <span className="mx-2">•</span>
                                <span>{issue.language || issue.repository?.language}</span>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {(issue.repositoryStars !== undefined || issue.repository?.stargazers_count !== undefined) && (
                            <div className="flex items-center gap-1">
                                <Star className="h-4 w-4" />
                                <span>{issue.repositoryStars || issue.repository?.stargazers_count || 0}</span>
                            </div>
                        )}
                        {(issue.commentCount !== undefined || issue.comments !== undefined) && (
                            <div className="flex items-center gap-1">
                                <MessageSquare className="h-4 w-4" />
                                <span>{issue.commentCount || issue.comments || 0} comments</span>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>

            <CardFooter className="px-6 pb-6">
                <a
                    href={issue.html_url || issue.issueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full"
                >
                    <Button variant="outline" className="w-full">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View on GitHub
                    </Button>
                </a>
            </CardFooter>
        </Card>
    );
}
