import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Briefcase, CheckCircle2 } from "lucide-react";
import { AuthLayout } from "./auth-layout";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import {

  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { BACKEND_URL } from "../lib/backend";

export default function StudentLogin({ setUserData }) {
  const [term, setTerm] = useState("Employed");
  const [error, seterror] = useState();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    try {
      const departmentvalue = term;
      const response = await axios.post(
        `${BACKEND_URL}/en/departments`,
        { department: departmentvalue }
      );
      if (response.data.message === "user saved") {
        setUserData([response.data.email, 0, 0, departmentvalue]);
        navigate("/college-details");
      } else {
        seterror("Invalid Department");
      }
    } catch (error) {
      console.error("Error navigating:", error);
    }
  };

  return (
    <AuthLayout
      title="Choose your employment status"
      description="Tell us where you stand so we can set up your student profile."
      footer={
        <>
          By signing up you accept <Link to="/t&c" className="underline">Terms and conditions</Link>
        </>
      }
    >
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
            Employment status
          </Label>
          <Select value={term} onValueChange={setTerm}>
            <SelectTrigger className="rounded-full">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Employed">Employed</SelectItem>
              <SelectItem value="Unemployed">Unemployed</SelectItem>
            </SelectContent>
          </Select>
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            You can update this later from your profile settings.
          </p>
        </div>
        <Button type="submit" className="w-full rounded-full">
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>
    </AuthLayout>
  );
}
