import React from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "./ui/card";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";

export default function UploadSuccess() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex w-full max-w-lg items-center justify-center px-4 py-16">
      <Card className="card-lift w-full overflow-hidden">
        <div className="bg-brand-gradient px-6 pb-5 pt-6 text-white">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/20">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <CardTitle className="font-display mt-3 text-white">Project upload done</CardTitle>
          <CardDescription className="text-white/75">Your project has been uploaded successfully.</CardDescription>
        </div>
        <CardContent className="space-y-4 pt-4">
          <Alert variant="success">
            <div>
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>Your project is now visible on your college dashboard.</AlertDescription>
            </div>
          </Alert>
          <Button onClick={() => navigate("/clgmain")} className="w-full rounded-full shadow-lg shadow-indigo-600/25">
            Back to dashboard <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
