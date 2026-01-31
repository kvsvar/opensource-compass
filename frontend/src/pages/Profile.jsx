import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { User } from 'lucide-react';

const LANGUAGES = [
    'JavaScript', 'Python', 'Java', 'TypeScript', 'Go',
    'Rust', 'C++', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Other'
];

export default function Profile() {
    const { user, updateProfile } = useAuth();
    const [formData, setFormData] = useState({
        githubUsername: '',
        preferredLanguages: [],
        experienceLevel: 'beginner',
        bio: '',
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                githubUsername: user.githubUsername || '',
                preferredLanguages: user.preferredLanguages || [],
                experienceLevel: user.experienceLevel || 'beginner',
                bio: user.bio || '',
            });
        }
    }, [user]);

    const handleLanguageToggle = (lang) => {
        setFormData(prev => ({
            ...prev,
            preferredLanguages: prev.preferredLanguages.includes(lang)
                ? prev.preferredLanguages.filter(l => l !== lang)
                : [...prev.preferredLanguages, lang]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            await updateProfile(formData);
            setMessage('Profile updated successfully!');
        } catch (error) {
            setMessage('Error updating profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <User className="h-8 w-8" />
                    <h1 className="text-3xl font-bold">Profile Settings</h1>
                </div>
                <p className="text-muted-foreground">
                    Manage your account preferences
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* User Info Card */}
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Account Info</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Username</p>
                            <p className="font-medium">{user?.username}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="font-medium">{user?.email}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Member Since</p>
                            <p className="font-medium">
                                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Settings Form */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Preferences</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {message && (
                                <div className={`p-3 text-sm rounded-md ${message.includes('success')
                                        ? 'bg-green-100 text-green-800 border border-green-200'
                                        : 'bg-destructive/10 text-destructive border border-destructive/20'
                                    }`}>
                                    {message}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label htmlFor="githubUsername" className="text-sm font-medium">
                                    GitHub Username
                                </label>
                                <Input
                                    id="githubUsername"
                                    placeholder="your-github-username"
                                    value={formData.githubUsername}
                                    onChange={(e) => setFormData({ ...formData, githubUsername: e.target.value })}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Link your GitHub profile to track your contributions
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="experienceLevel" className="text-sm font-medium">
                                    Experience Level
                                </label>
                                <select
                                    id="experienceLevel"
                                    value={formData.experienceLevel}
                                    onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Preferred Languages
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {LANGUAGES.map((lang) => (
                                        <Badge
                                            key={lang}
                                            variant={formData.preferredLanguages.includes(lang) ? 'default' : 'outline'}
                                            className="cursor-pointer"
                                            onClick={() => handleLanguageToggle(lang)}
                                        >
                                            {lang}
                                        </Badge>
                                    ))}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Select languages to get personalized recommendations
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="bio" className="text-sm font-medium">
                                    Bio
                                </label>
                                <textarea
                                    id="bio"
                                    rows={4}
                                    placeholder="Tell us about yourself..."
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    maxLength={200}
                                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                                />
                                <p className="text-xs text-muted-foreground">
                                    {formData.bio.length}/200 characters
                                </p>
                            </div>

                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
