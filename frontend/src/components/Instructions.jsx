import { Mail, Building2, ListChecks } from "lucide-react";
import { Link } from "react-router-dom";
import { Brand, PageHeader } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";

const items = [
    { title: "Organization Name", body: "Provide the full and official name of your Organization mentioned in the Government Database." },
    { title: "Address", body: "Include the complete postal address of your Organization, including street address, city, state, and ZIP code." },
    { title: "Organization ID", body: "Share the unique identification or registration number assigned to your institute or company." },
    { title: "Email", body: "Provide an official email address associated of your Organization. This could be a general contact email or an official representative's email of your Organization." },
    { title: "Website (Optional)", body: "If your Organization has an official website, you can include the URL. This is optional but this can speed up the authentication process." },
    { title: "Instructions", body: "Include any specific instructions or additional information that you think is relevant for the database entry." },
];

const Instructions = () => {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <header className="glass sticky top-0 z-40 border-b border-border/60">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                    <Brand />
                    <ThemeToggle />
                </div>
            </header>
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
                <PageHeader
                    eyebrow="Onboarding"
                    title="Add your organization"
                    description="Can’t find your college or company? Send us these details and we’ll add it."
                    backTo="/"
                    actions={
                        <Button asChild className="rounded-full">
                            <a href="mailto:teamschedio@gmail.com"><Mail className="h-4 w-4" /> Email us</a>
                        </Button>
                    }
                />
                <Card className="rounded-2xl border-border/70 shadow-lg shadow-indigo-600/[0.05]">
                    <CardHeader className="flex flex-row items-start gap-3">
                        <div className="bg-brand-gradient grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/25">
                            <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="font-display text-lg">What to send us</CardTitle>
                            <CardDescription>
                                Email the details below to teamschedio@gmail.com
                            </CardDescription>
                        </div>
                        <Badge variant="secondary" className="ml-auto hidden rounded-full sm:inline-flex">
                            <ListChecks className="mr-1 h-3 w-3" /> 6 items
                        </Badge>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Alert className="rounded-2xl">
                            <Mail className="h-4 w-4" />
                            <AlertDescription>
                                Send the required data to{' '}
                                <a href="mailto:teamschedio@gmail.com" className="font-medium text-primary hover:underline">
                                    teamschedio@gmail.com
                                </a>
                                {' '}with the subject “Add organization — [Your Name]”.
                            </AlertDescription>
                        </Alert>
                        {items.map((item, i) => (
                            <div key={item.title}>
                                {i > 0 && <Separator className="mb-4" />}
                                <h3 className="font-display text-[15px] font-semibold">{i + 1}. {item.title}</h3>
                                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                            </div>
                        ))}
                        <Separator />
                        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                            <Button variant="outline" asChild className="rounded-full">
                                <Link to="/college-signup">Back to organization signup</Link>
                            </Button>
                            <Button asChild className="rounded-full">
                                <a href="mailto:teamschedio@gmail.com"><Mail className="h-4 w-4" /> Compose email</a>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
};

export default Instructions;
