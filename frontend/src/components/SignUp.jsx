import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import { AuthLayout } from './auth-layout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Spinner } from './ui/spinner';
import { BACKEND_URL } from "../lib/backend";

export default function SignUp() {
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
                `${BACKEND_URL}/en/signup`,
                formData
            );
            if (response.data.message === 'User Already Exists') {
                setErrorMessage('User Already Exists');
            } else {
                const mailid = response.data.mail;
                navigate(`/Check-email/${mailid}`);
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
            title="Create your student account"
            description="Enter your email — we'll send a verification link to continue."
            footer={
                <>
                    Already have an account?{' '}
                    <Link to="/SignIn" className="font-medium text-primary hover:underline">
                        Log in
                    </Link>
                    <div className="mt-2">
                        By signing up you accept our{' '}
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
                    <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            id="username"
                            type="email"
                            name="username"
                            placeholder="you@example.com"
                            title="min lenth 4 should contain special charecter"
                            minLength={3}
                            value={formData.username}
                            onChange={handleInputChange}
                            required
                            autoComplete="username"
                            className="pl-9"
                        />
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        Use your personal or college email. The verification link expires — check spam too.
                    </p>
                </div>
                <Button type="submit" className="w-full rounded-full" disabled={loading}>
                    {loading && <Spinner className="mr-2" />}
                    {loading ? 'Sending link…' : 'Continue'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
