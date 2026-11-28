import { Link } from "react-router-dom";
import { ScrollText } from "lucide-react";
import { Brand, PageHeader } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";

const clauses = [
    { title: "1. Acceptance of Terms", body: "By accessing and using Schedio (the \u201CPlatform\u201D), you agree to comply with and be bound by the following terms and conditions of use. If you do not agree with any part of these terms, you may not use the Platform." },
    { title: "2. User Registration", body: "To access certain features of the Platform, you may be required to register an account. You agree to provide accurate and complete information during the registration process. You are responsible for maintaining the confidentiality of your account and password." },
    { title: "3. Project Uploads", body: "(a) Users may upload projects, including but not limited to documents, images, and other relevant materials. (b) Schedio reserves the right to review and remove any content that violates these terms or is deemed inappropriate." },
    { title: "4. Intellectual Property", body: "(a) Users retain ownership of their uploaded projects. (b) By uploading projects, users grant Schedio a non-exclusive, royalty-free license to use, display, and distribute the content on and through the Platform." },
    { title: "5. Privacy", body: "(a) Schedio respects user privacy. Please refer to our Privacy Policy for details on how personal information is collected, used, and protected." },
    { title: "6. Prohibited Conduct", body: "(a) Users agree not to engage in any conduct that violates applicable laws or the rights of others. (b) Prohibited conduct includes, but is not limited to, uploading malicious software, spamming, and engaging in illegal activities." },
    { title: "7. Security", body: "(a) Users are responsible for maintaining the security of their accounts. (b) Users must promptly notify Schedio of any unauthorized access or security breaches." },
    { title: "8. Termination", body: "Schedio reserves the right to terminate or suspend access to the Platform, with or without cause, at its sole discretion." },
    { title: "9. Disclaimer of Warranties", body: "(a) The Platform is provided \u201Cas is\u201D and without any warranty of any kind, whether express or implied. (b) Schedio makes no representations or warranties regarding the accuracy, completeness, or reliability of any content on the Platform." },
    { title: "10. Limitation of Liability", body: "(a) Schedio shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising out of or in connection with the use or inability to use the Platform." },
    { title: "11. Modifications to Terms", body: "Schedio reserves the right to modify these terms at any time. Users are responsible for regularly reviewing the terms." },
];

const TermsAndConditions = () => {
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
          eyebrow="Legal"
          title="Terms & Conditions"
          description="Please review these terms carefully before using Schedio."
          backTo="/"
        />
        <Card className="rounded-2xl border-border/70 shadow-lg shadow-indigo-600/[0.05]">
          <CardHeader className="flex flex-row items-start gap-3">
            <div className="bg-brand-gradient grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/25">
              <ScrollText className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="font-display text-lg">Platform terms</CardTitle>
              <CardDescription>Last updated · applies to students, colleges and recruiters</CardDescription>
            </div>
            <Badge variant="secondary" className="ml-auto hidden rounded-full sm:inline-flex">11 clauses</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {clauses.map((c, i) => (
              <div key={c.title}>
                {i > 0 && <Separator className="mb-4" />}
                <h3 className="font-display text-[15px] font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
              </div>
            ))}
            <Separator />
            <p className="text-center text-xs text-muted-foreground">
              Questions about these terms?{' '}
              <a href="mailto:teamschedio@gmail.com" className="font-medium text-primary hover:underline">teamschedio@gmail.com</a>
              {' · '}<Link to="/" className="font-medium text-primary hover:underline">Back home</Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default TermsAndConditions;
