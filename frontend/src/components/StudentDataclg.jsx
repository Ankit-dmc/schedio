import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Copy,
  Check,
  Download,
  X,
  Heart,
  FolderOpen,
  Layers,
  Code2,
  FileText,
  GraduationCap,
  Mail,
  BookOpen,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Separator } from "./ui/separator";
import { Skeleton } from "./ui/skeleton";
import { PageHeader } from "./brand";
import NothingHere from "./nothinghere";
import { BACKEND_URL } from "../lib/backend";

export default function StudentDataclg({ dis, handleclick, ...props }) {
  // Accept either a raw id string or a whole student object (team lists use
  // `{ id }`, students elsewhere use `_id`). A missing id means "not loaded
  // yet" (loading state); a present but malformed id is a real error
  // (explicit error UI, no doomed request).
  const rawId = props.studata;
  const hasId = rawId !== null && rawId !== undefined;
  const projid = hasId && typeof rawId === "object" ? (rawId._id ?? rawId.id) : rawId;
  const isValidId = typeof projid === "string" && /^[0-9a-fA-F]{24}$/.test(projid);
  const [showCopyMessage, setShowCopyMessage] = useState(false);
  const exit = () => dis();

  const handleDownload = () => {
    alert("Please enable background graphics in more settings for better output.");
    window.print();
  };

  const share = () => {
    navigator.clipboard
      .writeText(`${window.location.origin}/clgmain/${projid}`)
      .then(() => setShowCopyMessage(true))
      .catch((err) => console.error("Failed to copy: ", err));
  };

  const [studata, setstudata] = useState("null");
  const [projects, setprojects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  // Settles the first fetch: while loading, the loading UI shows instead of
  // the half-empty profile, and a failed fetch (404/500) transitions to the
  // error UI instead of skeletons forever or a fake empty profile.
  const [fetchState, setFetchState] = useState("loading");
  const [projectsError, setProjectsError] = useState(false);
  // Reset per-student state when the id changes (render phase, so the commit
  // never paints the previous student's profile or projects while the new
  // fetch is in flight).
  const [lastProjid, setLastProjid] = useState(projid);
  if (projid !== lastProjid) {
    setLastProjid(projid);
    setFetchState("loading");
    setstudata("null");
    setprojects([]);
    setProjectsError(false);
    setLoadingProjects(true);
  }

  useEffect(() => {
    if (!isValidId) {
      return;
    }
    setFetchState("loading");
    const fetchData = async () => {
      try {
        const response = await axios.post(
          `${BACKEND_URL}/en/getstudendata`,
          { data: projid }
        );
        setstudata(response.data);
        setFetchState("ready");
      } catch (error) {
        console.error("Failed to load student:", error);
        setFetchState("error");
      }
    };
    fetchData();
  }, [projid, isValidId]);

  useEffect(() => {
    // No student loaded yet (or id invalid): nothing to fetch projects for.
    if (!isValidId || !studata || studata === "null") {
      return;
    }
    const fetchprojdata = async () => {
      try {
        const response = await axios.post(
          `${BACKEND_URL}/en/fetchprojdata`,
          { data: studata.projects }
        );
        setprojects(response.data);
        setProjectsError(false);
      } catch (error) {
        setprojects([]);
        setProjectsError(true);
      } finally {
        setLoadingProjects(false);
      }
    };
    fetchprojdata();
  }, [studata, isValidId]);

  const photoUrl = studata?.photo
    ? `${BACKEND_URL}/en/image/${studata.photo}`
    : undefined;

  const loaded = studata && studata !== "null";

  if (!hasId || (isValidId && fetchState === "loading")) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Student"
          title="Student profile"
          description="Loading student…"
        />
        <Card className="overflow-hidden rounded-2xl">
          <CardContent className="space-y-3 pt-6">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isValidId || fetchState === "error") {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Student"
          title="Profile unavailable"
          description="This profile could not be loaded. The link may be invalid or the student may no longer exist."
          actions={
            <Button variant="outline" size="sm" onClick={exit} className="rounded-full">
              <ArrowLeft className="h-4 w-4" /> Go back
            </Button>
          }
        />
        <NothingHere
          title="Could not load this profile"
          description="Check the link and try again, or pick another student from the list."
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Student"
        title={loaded ? studata?.student_name || "Student profile" : "Student profile"}
        description={loaded ? studata?.college_name || "" : "Loading student..."}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleDownload} className="rounded-full">
              <Download className="h-4 w-4" /> Download
            </Button>
            <Button variant="outline" size="sm" onClick={share} className="rounded-full">
              {showCopyMessage ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {showCopyMessage ? "Link copied" : "Copy link"}
            </Button>
            <Button variant="ghost" size="sm" onClick={exit} className="rounded-full">
              <X className="h-4 w-4" /> Exit
            </Button>
          </>
        }
      />

      <Card className="bg-brand-gradient overflow-hidden border-0 text-white shadow-xl shadow-indigo-600/20">
        <CardContent className="relative flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(420px 180px at 85% 10%, rgba(255,255,255,0.35), transparent), radial-gradient(360px 200px at 10% 100%, rgba(255,255,255,0.18), transparent)",
            }}
          />
          {!loaded ? (
            <div className="relative flex w-full items-center gap-4">
              <Skeleton className="h-20 w-20 rounded-full bg-white/20" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-48 bg-white/20" />
                <Skeleton className="h-4 w-64 bg-white/20" />
              </div>
            </div>
          ) : (
            <>
              <Avatar className="relative h-20 w-20 shrink-0 ring-2 ring-white/40">
                {photoUrl && <AvatarImage src={photoUrl} alt="Profile" />}
                <AvatarFallback className="bg-white/20 text-xl font-bold text-white">
                  {(studata?.student_name || "S").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="relative min-w-0 flex-1">
                <h2 className="font-display truncate text-xl font-bold tracking-tight">
                  {studata?.student_name}
                </h2>
                <div className="mt-1 space-y-0.5 text-sm text-white/80">
                  {studata?.email_address && (
                    <span className="flex items-center gap-1.5 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0" /> {studata.email_address}
                    </span>
                  )}
                  {studata?.college_name && (
                    <span className="flex items-center gap-1.5 truncate">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0" /> {studata.college_name}
                    </span>
                  )}
                  {studata?.field_name && (
                    <span className="flex items-center gap-1.5 truncate">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" /> {studata.field_name}
                    </span>
                  )}
                </div>
              </div>
              <div className="relative flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-end">
                <Badge className="border-white/25 bg-white/15 text-white hover:bg-white/20">
                  <FolderOpen className="mr-1 h-3 w-3" />
                  {studata?.projects?.length || 0} Project{(studata?.projects?.length || 0) === 1 ? "" : "s"}
                </Badge>
                {studata?.skills?.length > 0 && (
                  <Badge className="border-white/25 bg-white/15 text-white hover:bg-white/20">
                    <Code2 className="mr-1 h-3 w-3" /> {studata.skills.length} Skills
                  </Badge>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="card-lift">
          <CardHeader className="flex flex-row items-center gap-2.5 space-y-0 pb-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-300">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <CardTitle className="font-display text-base">Active domains</CardTitle>
              <CardDescription>Fields this student works in</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {studata?.Domains && studata.Domains.length > 0 ? (
              studata.Domains.map((domain, i) => <Badge key={i} variant="outline">{domain}</Badge>)
            ) : (
              <span className="text-sm text-muted-foreground">None listed</span>
            )}
          </CardContent>
        </Card>
        <Card className="card-lift">
          <CardHeader className="flex flex-row items-center gap-2.5 space-y-0 pb-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-300">
              <Code2 className="h-4 w-4" />
            </span>
            <div>
              <CardTitle className="font-display text-base">Skills</CardTitle>
              <CardDescription>Tools and languages</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {studata?.skills && Array.isArray(studata.skills) && studata.skills.length > 0 ? (
              studata.skills.map((skill, i) => <Badge key={i} variant="secondary">{skill}</Badge>)
            ) : (
              <span className="text-sm text-muted-foreground">None listed</span>
            )}
          </CardContent>
        </Card>
        <Card className="card-lift">
          <CardHeader className="flex flex-row items-center gap-2.5 space-y-0 pb-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300">
              <FileText className="h-4 w-4" />
            </span>
            <div>
              <CardTitle className="font-display text-base">Bio</CardTitle>
              <CardDescription>In their own words</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {studata?.Description || "No description provided."}
            </p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div>
        <h3 className="font-display mb-3 text-lg font-semibold tracking-tight">
          Projects{" "}
          <span className="text-sm font-normal text-muted-foreground">
            ({projects.length})
          </span>
        </h3>
        {loadingProjects ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-2 rounded-xl border bg-card p-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : projectsError ? (
          <NothingHere title="Could not load projects" description="Check your connection and try again." />
        ) : projects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <Card
                key={index}
                className="card-lift min-w-0 cursor-pointer"
                onClick={() => handleclick(project._id)}
              >
                <CardContent className="flex gap-3 pt-6">
                  <Avatar className="h-12 w-12 shrink-0 ring-1 ring-border">
                    <AvatarImage
                      src={`${BACKEND_URL}/en/image/${project.photo}`}
                      alt="Profile"
                    />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      <FolderOpen className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-display truncate font-semibold">{project.Project_Name}</p>
                    <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{project.Description}</p>
                    <div className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
                      <Heart className="h-3.5 w-3.5" /> View project
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <NothingHere title="Nothing here" description="This student has no projects yet." />
        )}
      </div>

      <Button variant="outline" size="sm" onClick={exit} className="rounded-full">
        <ArrowLeft className="h-4 w-4" /> Go back
      </Button>
    </div>
  );
}
