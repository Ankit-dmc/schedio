import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "./ui/card";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import { Spinner } from "./ui/spinner";
import { CloudUpload } from "lucide-react";

export default function UploadPending() {
  return (
    <div className="mx-auto flex w-full max-w-lg items-center justify-center px-4 py-16">
      <Card className="card-lift w-full overflow-hidden">
        <div className="bg-brand-gradient px-6 pb-5 pt-6 text-white">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/20">
            <CloudUpload className="h-5 w-5" />
          </span>
          <CardTitle className="font-display mt-3 text-white">Project uploading</CardTitle>
          <CardDescription className="text-white/75">Your project is being uploaded. Please wait.</CardDescription>
        </div>
        <CardContent className="pt-4">
          <Alert>
            <Spinner className="mt-0.5" />
            <div>
              <AlertTitle>Upload in progress</AlertTitle>
              <AlertDescription>Do not close this tab until the upload completes.</AlertDescription>
            </div>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
