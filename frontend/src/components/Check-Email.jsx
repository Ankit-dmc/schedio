import { Link, useParams } from "react-router-dom";
import { MailCheck, Inbox, ArrowLeft } from "lucide-react";
import { AuthLayout } from "./auth-layout";
import { Button } from "./ui/button";

export default function CheckEmail() {
    const params = useParams();
    const token = params.mailid;
    return (
        <AuthLayout
            title="Check your inbox"
            description={
                token
                    ? `We've sent a verification email to ${token}. Open it and follow the link to continue — it may take a minute to arrive.`
                    : "We've sent you an email with a link to continue. Please check your inbox and follow the instructions."
            }
            footer={
                <>
                    Wrong email?{' '}
                    <Link to="/wru" className="font-medium text-primary hover:underline">
                        Try signing up again
                    </Link>
                </>
            }
        >
            <div className="flex flex-col items-center gap-4 py-2 text-center">
                <div className="bg-brand-gradient grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg shadow-indigo-600/25">
                    <MailCheck className="h-7 w-7" />
                </div>
                <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                    <Inbox className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Can’t find it? Check spam and promotions, then wait a minute before retrying.
                </p>
                <Button variant="outline" asChild className="w-full rounded-full">
                    <Link to="/SignIn">
                        <ArrowLeft className="h-4 w-4" />
                        Back to sign in
                    </Link>
                </Button>
            </div>
        </AuthLayout>
    );
}
