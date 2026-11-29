import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Camera, Pencil, FolderKanban, User as UserIcon, Heart, Layers, Compass } from "lucide-react";
import ProjectCard from "./ProjectCard";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Separator } from "./ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { EmptyState } from "./ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {

  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { BACKEND_URL } from "../lib/backend";

export default function StudentProfile({
  studentproj,
  handlestudentdetail,
  studentdetail,
  handleclick,
}) {
  const [editMode, setEditMode] = useState(false);
  const [studentDescription, setStudentDescription] = useState("");
  const [studentorganization, setStudentOrganization] = useState("");
  const [studentfield, setStudentField] = useState("");

  const handlePhotoChange = async (event) => {
    const selectedProfilePhoto = event.target.files[0];
    if (selectedProfilePhoto) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64data = reader.result.split(",")[1];
        let temp = event.target.value;
        const profilePhotoName = temp.replace("C:\\fakepath\\", "");

        try {
          await axios.post(
            `${BACKEND_URL}/en/uploadProfilePhoto`,
            {
              profilePhoto: base64data,
              pphotoname: profilePhotoName,
              userId: studentdetail._id,
            }
          );
          handlestudentdetail();
        } catch (error) {
          console.error("Error uploading photo:", error);
        }
      };
      reader.readAsDataURL(selectedProfilePhoto);
    }
  };

  const handleEditClick = () => {
    setEditMode(true);
  };

  const handleStudentDescription = (event) => {
    setStudentDescription(event.target.value);
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setStudentDescription(studentdetail?.Description || "");
    setStudentField(studentdetail?.field_name || "");
    setStudentOrganization(studentdetail?.college_name || "");
  };

  const handleStudentDescriptionSave = async () => {
    setEditMode(false);
    try {
      await axios.post(
        `${BACKEND_URL}/en/uploadDescription`,
        {
          studentDescription: studentDescription,
          studentorganization: studentorganization,
          studentfield: studentfield,
          userId: studentdetail._id,
        }
      );
    } catch (error) {
      console.error("Error saving description:", error);
    }
    handlestudentdetail();
  };

  useEffect(() => {
    setStudentDescription(studentdetail?.Description || "");
    setStudentField(studentdetail?.field_name || "");
    setStudentOrganization(studentdetail?.college_name || "");
  }, [studentdetail]);

  const photo = studentdetail?.photo
    ? `${BACKEND_URL}/en/image/${studentdetail.photo}`
    : null;
  const name = studentdetail?.student_name || "Student";
  const initials = name.trim().split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  const stats = useMemo(() => {
    const projects = Array.isArray(studentproj) ? studentproj.length : 0;
    const likes = Array.isArray(studentproj)
      ? studentproj.reduce((sum, p) => sum + (p?.Likes ?? 0), 0)
      : 0;
    const skillSet = new Set();
    (Array.isArray(studentproj) ? studentproj : []).forEach((p) => {
      (Array.isArray(p?.Skills) ? p.Skills : []).forEach((s) => skillSet.add(s));
    });
    return [
      { icon: FolderKanban, label: "Projects", value: projects },
      { icon: Heart, label: "Likes earned", value: likes },
      { icon: Layers, label: "Skills used", value: skillSet.size },
    ];
  }, [studentproj]);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-2xl">
        <div className="bg-brand-gradient relative h-28 sm:h-36">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(500px 200px at 15% 0%, rgba(255,255,255,.22), transparent), radial-gradient(420px 180px at 90% 100%, rgba(255,255,255,.14), transparent)",
            }}
          />
        </div>
        <CardContent className="pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end">
            <div className="relative w-fit">
              <Avatar className="h-20 w-20 border-4 border-background shadow-lg sm:h-24 sm:w-24">
                {photo ? <AvatarImage src={photo} alt="Profile" /> : null}
                <AvatarFallback className="bg-brand-gradient text-xl font-bold text-white">{initials}</AvatarFallback>
              </Avatar>
              <label
                htmlFor="fileInput"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-card shadow-sm transition-colors hover:bg-muted"
                title="Change photo"
              >
                <Camera className="h-4 w-4" />
              </label>
              <input
                id="fileInput"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display truncate text-xl font-bold tracking-tight sm:text-2xl">{name}</h2>
              <p className="truncate text-sm text-muted-foreground">
                {studentdetail?.email_address}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {studentdetail?.field_name && (
                  <Badge variant="secondary" className="rounded-full">{studentdetail.field_name}</Badge>
                )}
                {studentdetail?.college_name && (
                  <Badge variant="outline" className="rounded-full">{studentdetail.college_name}</Badge>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleEditClick} className="rounded-full">
              <Pencil className="h-4 w-4" />
              Edit profile
            </Button>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center gap-2.5 rounded-xl bg-muted/40 px-3 py-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-card ring-1 ring-border/60">
                  <s.icon className="h-4 w-4 text-primary" />
                </span>
                <span className="min-w-0">
                  <span className="font-display block text-base font-bold leading-none">{s.value}</span>
                  <span className="block truncate text-xs text-muted-foreground">{s.label}</span>
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="projects" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 rounded-full">
          <TabsTrigger value="projects" className="rounded-full">
            <FolderKanban className="h-4 w-4" />
            Projects
          </TabsTrigger>
          <TabsTrigger value="about" className="rounded-full">
            <UserIcon className="h-4 w-4" />
            About
          </TabsTrigger>
        </TabsList>

        <TabsContent value="projects" className="pt-4">
          <Card className="rounded-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base">
                My projects
                {studentproj?.length > 0 ? ` (${studentproj.length})` : ""}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!studentproj || studentproj.length === 0 ? (
                <EmptyState
                  icon={Compass}
                  title="No projects yet"
                  description="Projects you are part of will show up here."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {studentproj.map((suggestion) => (
                    <div
                      key={suggestion._id}
                      onClick={() => handleclick && handleclick(suggestion._id)}
                      className="min-w-0 cursor-pointer"
                    >
                      <ProjectCard projinfo={suggestion} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about" className="pt-4">
          <Card className="rounded-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base">About</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid gap-1">
                <span className="text-muted-foreground">Employment status</span>
                <span className="font-medium">{studentdetail?.field_name || "—"}</span>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Organization</span>
                <span className="font-medium">{studentdetail?.college_name || "—"}</span>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Bio</span>
                <span className="font-medium">
                  {studentdetail?.Description || "No bio added yet."}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={editMode} onOpenChange={(open) => !open && handleCancelEdit()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Edit profile</DialogTitle>
            <DialogDescription>
              Update your employment status, organization and bio.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Employment status</Label>
              <Select value={studentfield} onValueChange={setStudentField}>
                <SelectTrigger className="rounded-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Employed">Employed</SelectItem>
                  <SelectItem value="Unemployed">Unemployed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="org">Organization</Label>
              <Input
                id="org"
                type="text"
                placeholder="Enter your organization name"
                value={studentorganization}
                onChange={(e) => setStudentOrganization(e.target.value)}
                className="rounded-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell something about yourself"
                value={studentDescription}
                onChange={handleStudentDescription}
                rows={4}
                className="rounded-2xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit} className="rounded-full">
              Cancel
            </Button>
            <Button onClick={handleStudentDescriptionSave} className="rounded-full">Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
