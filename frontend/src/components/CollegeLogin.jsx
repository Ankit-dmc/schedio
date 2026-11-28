import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Building2, Search } from 'lucide-react';
import { AuthLayout } from './auth-layout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Spinner } from './ui/spinner';
import { BACKEND_URL } from "../lib/backend";

export default function CollegeLogin() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const { errorMessage: initialErrorMessage } = useParams();
    const [errorMessage, setErrorMessage] = useState(
        initialErrorMessage ? decodeURIComponent(initialErrorMessage) : ''
    );
    const [term, setTerm] = useState('');
    const [suggestions1, setSuggestions1] = useState([]);
    const handleInputChange = async (event) => {
        const inputValue = event.target.value;
        setTerm(inputValue);
        if (inputValue.length === 0) {
            setSuggestions1([]);
            return;
        } else {
            try {
                const response = await axios.get(
                    `${BACKEND_URL}/en/signup_college?term=${encodeURIComponent(inputValue)}`
                );
                const data = response.data;
                setSuggestions1(data);
            } catch (error) {
                console.error('Error fetching autocomplete data:', error);
            }
        }
    };

    const handleSuggestionClick = (suggestion1) => {
        setTerm(suggestion1);
        setSuggestions1([]);
    };

    const handle = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const CollegeName = term;
            const response = await axios.post(
                `${BACKEND_URL}/en/signup_college`,
                { serverCollegeName: CollegeName }
            );

            if (response.data.message === 'User already registered') {
                setErrorMessage('User Already Exists');
            } else {
                const mailid = response.data.mail;
                navigate(`/Check-email/${mailid}`);
            }
        } catch (error) {
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Find your organization"
            description="Start typing your college or institution name and pick it from the list."
            footer={
                <>
                    Already have an account?{' '}
                    <Link to="/SignIn" className="font-medium text-primary hover:underline">
                        Log in
                    </Link>
                    <div className="mt-1">
                        Can&apos;t find your organization?{' '}
                        <Link to="/Ins" className="font-medium text-primary hover:underline">
                            Request to add it
                        </Link>
                    </div>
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
            <form onSubmit={handle} method="post" className="space-y-4">
                <div className="relative space-y-2">
                    <Label htmlFor="collegeInput8">Organization name</Label>
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            name="serverCollegeName"
                            type="text"
                            id="collegeInput8"
                            placeholder="e.g. Indian Institute of Technology…"
                            value={term}
                            onChange={handleInputChange}
                            minLength="3"
                            required
                            autoComplete="off"
                            className="pl-9"
                        />
                    </div>
                    {suggestions1.length > 0 && (
                        <div className="absolute z-10 max-h-52 w-full overflow-auto rounded-xl border border-border/70 bg-popover shadow-xl">
                            {suggestions1.map((suggestion1, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleSuggestionClick(suggestion1)}
                                    className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-accent"
                                >
                                    <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                                    <span className="truncate">{suggestion1}</span>
                                </button>
                            ))}
                        </div>
                    )}
                    <p className="text-xs text-muted-foreground">Pick the exact official name so verification succeeds.</p>
                </div>
                <Button type="submit" className="w-full rounded-full" disabled={loading}>
                    {loading && <Spinner className="mr-2" />}
                    {loading ? 'Checking…' : 'Continue'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
