import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Compass } from 'lucide-react';

const LANGUAGES = [
    'JavaScript', 'Python', 'Java', 'TypeScript', 'Go',
    'Rust', 'C++', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Other'
];

export default function Register() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        experienceLevel: 'beginner',
        preferredLanguages: [],
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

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
        setError('');

        if (formData.preferredLanguages.length === 0) {
            setError('Please select at least one programming language');
            return;
        }

        setLoading(true);

        try {
            await register(formData);
            navigate('/discover');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
            <Card className="w-full max-w-2xl">
                <CardHeader className="space-y-4">
                    <div className="flex items-center justify-center">
                        <Compass className="h-12 w-12" />
                    </div>
                    <div className="text-center">
                        <CardTitle className="text-2xl">Create Your Account</CardTitle>
                        <CardDescription>Start discovering beginner-friendly open source issues</CardDescription>
                    </div>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        {error && (
                            <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md">
                                {error}
                            </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label htmlFor="username" className="text-sm font-medium">
                                    Username
                                </label>
                                <Input
                                    id="username"
                                    placeholder="johndoe"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    required
                                    minLength={3}
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium">
                                    Email
                                </label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="john@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-sm font-medium">
                                Password
                            </label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="experienceLevel" className="text-sm font-medium">
                                Experience Level
                            </label>
                            <select
                                id="experienceLevel"
                                value={formData.experienceLevel}
                                onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                Preferred Languages (select at least one)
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
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col space-y-4">
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account'}
                        </Button>
                        <div className="text-sm text-center text-muted-foreground">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary hover:underline font-medium">
                                Sign in
                            </Link>
                        </div>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
