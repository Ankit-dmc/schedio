import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, GraduationCap, Building2, Briefcase, Check } from "lucide-react";
import { AuthLayout } from "./auth-layout";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Label } from "./ui/label";
import { cn } from "../lib/utils";

const roles = [
    {
        value: "Individual",
        title: "Student / Individual",
        description: "Showcase projects and get hired",
        icon: GraduationCap,
        to: "/signup",
    },
    {
        value: "Organization",
        title: "College / Organization",
        description: "Manage students, boost placements",
        icon: Building2,
        to: "/college-signup",
    },
    {
        value: "Recruiter",
        title: "Recruiter",
        description: "Discover verified engineering talent",
        icon: Briefcase,
        to: "/hrsignup",
    },
];

export default function Category() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        year: "Individual"
    });
    const handle = (event) => {
        event.preventDefault();
        if (formData.year === 'Individual') {
            navigate('/signup');
        } else if (formData.year === 'Recruiter') {
            navigate('/hrsignup');
        } else {
            navigate('/college-signup');
        }
    };

    return (
        <AuthLayout
            title="Who are you joining as?"
            description="Pick the account type that fits you — you can’t change this later."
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
            <form onSubmit={handle} className="space-y-4">
                <div className="grid gap-2.5" role="radiogroup" aria-label="Account type">
                    {roles.map((r) => {
                        const selected = formData.year === r.value;
                        return (
                            <button
                                key={r.value}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => setFormData({ year: r.value })}
                                className="text-left outline-none"
                            >
                                <Card
                                    className={cn(
                                        "card-lift rounded-2xl transition-all",
                                        selected
                                            ? "border-primary ring-2 ring-primary/60 shadow-lg shadow-indigo-600/15"
                                            : "border-border/70 hover:border-primary/40 hover:bg-muted/50"
                                    )}
                                >
                                    <CardContent className="flex items-center gap-3 p-3.5">
                                        <div className={cn(
                                            "grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors",
                                            selected ? "bg-brand-gradient text-white shadow-md shadow-indigo-600/25" : "bg-primary/10 text-primary"
                                        )}>
                                            <r.icon className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold">{r.title}</p>
                                            <p className="truncate text-xs text-muted-foreground">{r.description}</p>
                                        </div>
                                        <div
                                            className={cn(
                                                "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors",
                                                selected ? "border-primary bg-primary text-primary-foreground" : "border-input text-transparent"
                                            )}
                                        >
                                            <Check className="h-3 w-3" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </button>
                        );
                    })}
                </div>
                <input type="hidden" name="year" value={formData.year} required />
                <Label className="sr-only" htmlFor="role-next">Continue</Label>
                <Button id="role-next" type="submit" className="w-full rounded-full">
                    Continue as {formData.year === "Individual" ? "student" : formData.year === "Recruiter" ? "recruiter" : "college"}
                    <ArrowRight className="h-4 w-4" />
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                    Colleges verify students · Recruiters search verified work
                </p>
            </form>
        </AuthLayout>
    );
}
