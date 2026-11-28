import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, KeyRound } from 'lucide-react';
import { AuthLayout } from './auth-layout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Spinner } from './ui/spinner';
import { BACKEND_URL } from "../lib/backend";

export default function ForgotPassword() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
    });
    const { errorMessage: initialErrorMessage } = useParams();
    const [errorMessage, setErrorMessage] = useState(
        initialErrorMessage ? decodeURIComponent(initialErrorMessage) : ''
    );
    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post(
                `${BACKEND_URL}/en/fpassword`,
                formData
            );
            if (response.data.message === 'User does not exist') {
                setErrorMessage('User does not exist');
            } else {
                navigate('/Check-email');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    return (
        <AuthLayout
            title="Reset your password"
            description="Enter your registered email and we'll send you a secure reset link."
            footer={
                <>
                    Remember it now?{' '}
                    <Link to="/SignIn" className="font-medium text-primary hover:underline">
                        Back to log in
                    </Link>
                    <div className="mt-2">
                        New to Schedio?{' '}
                        <Link to="/wru" className="font-medium text-primary hover:underline">
                            Sign up
                        </Link>
                        {' · '}
                        <Link to="/t&c" className="underline">
                            Terms and conditions
                        </Link>
                    </div>
                </>
            }
        >
            {errorMessage && (
                <Alert variant="destructive">
                    <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="username">Email</Label>
                    <Input
                        id="username"
                        type="email"
                        name="username"
                        placeholder="you@example.com"
                        minLength={3}
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                        autoComplete="username"
                    />
                    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                        <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        The link expires after a short time. If it expires, request a new one.
                    </p>
                </div>
                <Button type="submit" className="w-full rounded-full" disabled={loading}>
                    {loading && <Spinner className="mr-2" />}
                    {loading ? 'Sending…' : 'Send reset link'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
