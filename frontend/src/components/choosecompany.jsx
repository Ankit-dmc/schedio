import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Search } from 'lucide-react';
import { AuthLayout } from './auth-layout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Spinner } from './ui/spinner';
import { BACKEND_URL } from "../lib/backend";

export default function Company({ setUserData }) {
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [term1, setTerm1] = useState('');
    const [suggestions1, setSuggestions1] = useState([]);

    const navigate = useNavigate();
    const handleInputChange = async (event) => {
        const inputValue = event.target.value;
        setTerm1(inputValue);
        if (inputValue.length === 0) {
            setSuggestions1([]);
            return;
        }

        try {
            const response = await axios.get(
                `${BACKEND_URL}/en/company-details?term1=${encodeURIComponent(term1)}`
            );
            const data = response.data;
            setSuggestions1(data);
        } catch (error) {
            console.error('Error fetching autocomplete data:', error);
        }
    };
    const submit = async () => {
        setLoading(true);
        try {
            const collegevalue = term1;
            const response = await axios.post(
                `${BACKEND_URL}/en/company-details`,
                { college: collegevalue }
            );
            if (response.data.message === 'user saved') {
                setUserData([response.data.email, 2, 1]);
                navigate('/hrmain');
            } else {
                setErrorMessage('Orgnization doesnt exist in our Database');
            }
        } catch (error) {
            console.error('Error navigating:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSuggestionClick = (suggestion1) => {
        setTerm1(suggestion1);
        setSuggestions1([]);
    };

    return (
        <AuthLayout
            title="Link your company"
            description="Search for your company so candidates see a verified recruiter profile."
            footer={
                <>
                    By signing up you accept our{' '}
                    <Link to="/t&c" className="underline">
                        Terms and conditions
                    </Link>
                </>
            }
        >
            {errorMessage && (
                <Alert variant="destructive">
                    <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
            )}
            <form
                action="/college-details"
                method="post"
                onSubmit={(e) => e.preventDefault()}
                className="space-y-4"
            >
                <div className="relative space-y-2">
                    <Label htmlFor="collegeInput">Company name</Label>
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="text"
                            id="collegeInput"
                            placeholder="Start typing your company name…"
                            minLength="3"
                            name="college"
                            value={term1}
                            onChange={handleInputChange}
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
                                    <Briefcase className="h-4 w-4 shrink-0 text-muted-foreground" />
                                    <span className="truncate">{suggestion1}</span>
                                </button>
                            ))}
                        </div>
                    )}
                    <p className="text-xs text-muted-foreground">Select the exact registered name for faster verification.</p>
                </div>
                <Button type="submit" value="submit" onClick={submit} className="w-full rounded-full" disabled={loading}>
                    {loading && <Spinner className="mr-2" />}
                    {loading ? 'Saving…' : 'Continue'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
