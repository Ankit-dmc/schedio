import React from "react";
import { Heart, MessageSquare, Share2, ArrowUpRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { BACKEND_URL } from "../lib/backend";

function initialsOf(name = "") {
  const parts = String(name || "").trim().split(/\s+/);
  if (!parts[0]) return "P";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProjectCard({ projinfo, onOpen, onLike, liked = false }) {
  if (!projinfo) return null;
  const info = projinfo;
  const cover = info.photo
    ? `${BACKEND_URL}/en/image/${info.photo}`
    : null;
  const skills = Array.isArray(info.Skills) ? info.Skills : [];
  const likeCount = info.Likes ?? info.likes ?? 0;
  const commentCount = Array.isArray(info.Comments)
    ? info.Comments.length
    : info.commentCount ?? 0;
  const college = info.College || info.college || "";
  const date = info.Date ? new Date(info.Date).toLocaleDateString() : "";
  const [coverFailed, setCoverFailed] = React.useState(false);
  const showCover = cover && !coverFailed;

  return (
    <Card className="card-lift group flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="bg-brand-gradient relative aspect-video w-full overflow-hidden">
        {showCover ? (
          <img
            src={cover}
            alt={info.Project_Name || "Project cover"}
            loading="lazy"
            onError={() => setCoverFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-white">
            <span className="font-display text-3xl font-bold tracking-tight">
              {initialsOf(info.Project_Name)}
            </span>
            <span className="max-w-[80%] truncate text-xs font-medium text-white/80">
              {info.Project_Name || "Untitled project"}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
      </div>
      <CardHeader className="space-y-2 pb-2">
        <div className="flex items-center gap-2.5">
          <Avatar className="h-8 w-8 ring-2 ring-primary/15">
            {showCover ? <AvatarImage src={cover} alt={info.Project_Name} /> : null}
            <AvatarFallback className="text-[11px] font-bold">{initialsOf(info.Project_Name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="font-display truncate text-[15px] font-semibold leading-tight">
              {info.Project_Name || "Untitled project"}
            </h3>
            {(college || date) && (
              <p className="truncate text-xs text-muted-foreground">
                {college}
                {college && date ? " · " : ""}
                {date}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 pb-2">
        {info.Description && (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{info.Description}</p>
        )}
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                #{skill}
              </Badge>
            ))}
            {skills.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{skills.length - 4} more
              </Badge>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t border-border/60 px-4 py-2.5">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Heart className={`h-3.5 w-3.5 ${liked ? "fill-destructive text-destructive" : ""}`} />
            {likeCount}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <MessageSquare className="h-3.5 w-3.5" />
            {commentCount}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {onLike && (
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onLike(info); }} aria-label="Like project">
              <Heart className={`h-4 w-4 ${liked ? "fill-destructive text-destructive" : ""}`} />
              <span className="sr-only">Like</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              const id = info._id;
              if (id && navigator.clipboard) {
                navigator.clipboard
                  .writeText(`${window.location.origin}/main/${id}`)
                  .catch(() => {});
              }
            }}
            aria-label="Share project"
          >
            <Share2 className="h-4 w-4" />
            <span className="sr-only">Share</span>
          </Button>
          {onOpen && (
            <Button variant="outline" size="sm" onClick={() => onOpen(info)}>
              Open
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
