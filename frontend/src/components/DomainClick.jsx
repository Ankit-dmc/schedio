import React from "react";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { PageHeader } from "./brand";
import { EmptyState } from "./ui/empty-state";
import ProjectCard from "./ProjectCard";

export default function DomainClick({ suggestions, handlebackClick, handleclick }) {
  const list = suggestions || [];
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Search"
        title="Search results"
        description={list.length ? `${list.length} project(s) found` : "Search projects by keyword"}
        actions={
          <>
            {list.length > 0 && (
              <Badge variant="secondary" className="rounded-full">
                {list.length} result{list.length === 1 ? "" : "s"}
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={handlebackClick} className="rounded-full">
              <ArrowLeft className="h-4 w-4" /> Go back
            </Button>
          </>
        }
      />
      {list.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Nothing here"
          description="No projects matched your search. Try a different keyword or clear the filters."
          action={
            <Button variant="outline" size="sm" onClick={handlebackClick} className="rounded-full">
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
