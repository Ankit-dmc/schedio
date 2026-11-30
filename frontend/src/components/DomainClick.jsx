import React from "react";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { PageHeader } from "./brand";
import { EmptyState } from "./ui/empty-state";
import ProjectCard from "./ProjectCard";

export default function DomainClick({ suggestions, handlebackClick, handlebackDashboard, handleclick, mode = "search", loadError = false, onRetry }) {
  const list = suggestions || [];
  const liked = mode === "liked";
  const eyebrow = liked ? "Liked" : "Search";
  const title = liked ? "Liked projects" : "Search results";
  const countWord = liked ? (list.length === 1 ? "like" : "likes") : (list.length === 1 ? "result" : "results");
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={list.length ? `${list.length} project(s) found` : liked ? "Projects you have liked" : "Search projects by keyword"}
        actions={
          <>
            {list.length > 0 && (
              <Badge variant="secondary" className="rounded-full">
                {list.length} {countWord}
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={handlebackClick} className="rounded-full">
              <ArrowLeft className="h-4 w-4" /> Go back
            </Button>
          </>
        }
      />
      {loadError ? (
        <EmptyState
          icon={SearchX}
          title="Couldn't load"
          description={liked ? "We couldn't load your liked projects. Check your connection and try again." : "We couldn't load the results. Check your connection and try again."}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {onRetry && (
                <Button size="sm" onClick={onRetry} className="rounded-full">
                  Try again
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handlebackDashboard || handlebackClick} className="rounded-full">
                <ArrowLeft className="h-4 w-4" /> Back to dashboard
              </Button>
            </div>
          }
        />
      ) : list.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Nothing here"
          description={liked ? "You have not liked any projects yet. Tap the heart on a project to save it here." : "No projects matched your search. Try a different keyword or clear the filters."}
          action={
            <Button variant="outline" size="sm" onClick={handlebackDashboard || handlebackClick} className="rounded-full">
              <ArrowLeft className="h-4 w-4" /> Back to dashboard
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((suggestion) => (
            <div
              key={suggestion._id}
              role="button"
              tabIndex={0}
              onClick={() => handleclick(suggestion._id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleclick(suggestion._id);
                }
              }}
              className="card-lift min-w-0 cursor-pointer rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ProjectCard projinfo={suggestion} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
