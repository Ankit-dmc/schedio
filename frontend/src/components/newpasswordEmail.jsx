import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from './auth-layout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Spinner } from './ui/spinner';
import { BACKEND_URL } from "../lib/backend";

function PasswordInput({ id, name, placeholder, value, onChange }) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative">
            <Input
                id={id}
                type={show ? 'text' : 'password'}
                name={name}
                placeholder={placeholder}
                pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[\W_]).{8,}"
                value={value}
                onChange={onChange}
                minLength={8}
                required
                autoComplete="new-password"
                title="should atleast conatin 1 capital 1 small 1 special char 1 number total of 8 char minimum"
                className="pr-10"
            />
            <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? `Hide ${placeholder}` : `Show ${placeholder}`}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground"
            >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
        </div>
    );
}

export default function NewpasswordEmail({ setUserData }) {
    const navigate = useNavigate();
    const params = useParams();
    const token = params.token;
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [error, seterror] = useState('');
    const [email, setemail] = useState('');
    useEffect(() => {
        const validateToken = async () => {
            const response = await axios
                .post(
                    `${BACKEND_URL}/en/validate-token/${token}`
                )
                .catch(() => {});

            if (response.data.message === 'Invalid token') {
                setErrorMessage(encodeURIComponent('Invalid Token'));
            } else if (response.data.message === 'Token expired') {
                setErrorMessage(encodeURIComponent('Token Expired'));
            } else {
                setemail(response.data.email);
            }
        };
        validateToken();
    }, [token]);
    useEffect(() => {
        if (errorMessage) {
            navigate(`/college-signup/${errorMessage}`);
        }
    }, [errorMessage, navigate]);
    const [formData, setFormData] = useState({
        password: '',
        cpassword: '',
    });
    useEffect(() => {
        setFormData((formData) => ({ ...formData, mail: email }));
    }, [email]);
    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post(
                `${BACKEND_URL}/en/mailpass`,
                { ...formData, token }
            );
            if (response.data.message === 'Passwords are not same') {
                seterror('Passwords are not same');
            } else if (response.data.message === 'college has been registered') {
                seterror('College registered');
            } else {
                setUserData([response.data.email, 1, 1]);
                navigate('/clgmain');
            }
        } catch (err) {
            seterror(err?.response?.data?.message || 'This link is invalid or expired. Please request a new one.');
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
            title="Secure your organization"
            description={email ? `Verified as ${email} — set a password for your organization account.` : 'Set a password for your organization account.'}
            footer={
                <>
                    By creating you accept our{' '}
                    <Link to="/t&c" className="underline">
                        Terms and conditions
                    </Link>
                </>
            }
        >
            {(errorMessage || error) && (
                <Alert variant="destructive">
                    <AlertDescription>{error || decodeURIComponent(errorMessage)}</AlertDescription>
                </Alert>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <PasswordInput id="password" name="password" placeholder="Create a password" value={formData.password} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="cpassword">Confirm password</Label>
                    <PasswordInput id="cpassword" name="cpassword" placeholder="Confirm password" value={formData.cpassword} onChange={handleInputChange} />
                    <p className="text-xs text-muted-foreground">Use 8+ characters with upper, lower, number and symbol.</p>
                </div>
                <Button type="submit" className="w-full rounded-full" disabled={loading}>
                    {loading && <Spinner className="mr-2" />}
                    {loading ? 'Saving…' : 'Continue'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
