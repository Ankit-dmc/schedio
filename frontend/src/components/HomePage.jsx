import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Search, ArrowRight, LayoutGrid, RotateCcw, Sparkles } from "lucide-react";
import ProjectCard from "./ProjectCard";
import { PageHeader } from "./brand";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { EmptyState } from "./ui/empty-state";
import { BACKEND_URL } from "../lib/backend";

const DOMAINS = [
  {
    name: "Healthcare",
    img: "https://www.national.edu/wp-content/uploads/2021/11/Nov_4_iStock-1127069581-scaled.jpeg",
  },
  {
    name: "Artificial Intelligence and Robotics",
    label: "Artificial Intelligence",
    img: "https://assets-global.website-files.com/61845f7929f5aa517ebab941/6440f9477c2a321f0dd6ab61_How%20Artificial%20Intelligence%20(AI)%20Is%20Used%20In%20Biometrics.jpg",
  },
  {
    name: "Web development",
    label: "Web Development",
    img: "https://sklc-tinymce-2021.s3.amazonaws.com/comp/2023/04/full-stack%20web%20development_1681290664.png",
  },
  {
    name: "Software development",
    label: "Software development",
    img: "https://blog.planview.com/wp-content/uploads/2020/01/Top-6-Software-Development-Methodologies.jpg",
  },
  {
    name: "E-Commerce and Marketplace development",
    label: "E-Commerce and Marketplace development",
    img: "https://product.hstatic.net/200000388585/product/khoa-ecommerce-leader_499927079ba847f1b0e4f8ec44fa3d90_1024x1024.jpg",
  },
  {
    name: "Cyber Security",
    label: "Cyber Security",
    img: "https://www.ctemag.com/sites/default/files/page_images/blockchain-tech-manufacturing.jpg",
  },
];

export default function HomePage({ handleOptionClick, handleDomainClick, handleclick }) {
  const [randomprj, setRandomprj] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeDomain, setActiveDomain] = useState("All");

  useEffect(() => {
    const getrecentprj = async () => {
      try {
        const response = await axios.get(
          `${BACKEND_URL}/en/getrecentprj`
        );
        setRandomprj(response.data);
      } catch (error) {
        console.error("Error occurred:", error);
      } finally {
        setLoading(false);
      }
    };

    getrecentprj();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return randomprj.filter((p) => {
      const matchesQuery =
        !q ||
        (p.Project_Name || "").toLowerCase().includes(q) ||
        (p.Description || "").toLowerCase().includes(q) ||
        (p.College || "").toLowerCase().includes(q);
      const matchesDomain =
        activeDomain === "All" || (p.Domain || p.domain || "") === activeDomain;
      return matchesQuery && matchesDomain;
    });
  }, [randomprj, search, activeDomain]);

  const pickDomain = (name) => {
    setActiveDomain(name);
    if (handleDomainClick && name !== "All") handleDomainClick(name);
  };

  const clearFilters = () => {
    setSearch("");
    setActiveDomain("All");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Discover"
        title={<>Fresh builds from <span className="text-gradient">student makers</span></>}
        description="Discover recent student projects across domains. Filter by domain or search to dive in."
        actions={
          handleOptionClick ? (
            <Button variant="outline" size="sm" onClick={() => handleOptionClick(2)} className="rounded-full">
              <LayoutGrid className="h-4 w-4" />
              See more
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : null
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DOMAINS.map((d) => (
          <button
            key={d.name}
            onClick={() => pickDomain(d.name)}
            className={`card-lift group overflow-hidden rounded-2xl border bg-card text-left ${
              activeDomain === d.name ? "ring-2 ring-primary" : "border-border/70"
            }`}
          >
            <div className="aspect-[16/7] w-full overflow-hidden bg-muted">
              <img
                src={d.img}
                alt={d.label || d.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
              {d.label || d.name}
            </div>
          </button>
        ))}
      </div>

      <Card className="rounded-2xl">
        <CardContent className="flex flex-col gap-3 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search projects by name, description or college"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-full pl-8"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {["All", ...DOMAINS.map((d) => d.name)].map((name) => (
              <Badge
                key={name}
                variant={activeDomain === name ? "default" : "outline"}
                className="cursor-pointer rounded-full px-3 py-1"
                onClick={() => pickDomain(name)}
              >
                {name}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2 rounded-2xl border border-border/70 bg-card p-3">
              <Skeleton className="aspect-video w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Try a different search term or domain filter."
          action={
            <Button variant="outline" size="sm" onClick={clearFilters} className="rounded-full">
              <RotateCcw className="h-4 w-4" />
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((suggestion) => (
            <div
              key={suggestion._id || suggestion.Project_Name}
              onClick={() => handleclick && handleclick(suggestion._id)}
              className="cursor-pointer"
            >
              <div className="mb-1.5 px-1 text-xs text-muted-foreground">
                {suggestion.College}{" "}
                {suggestion.Date && (
                  <span>· {new Date(suggestion.Date).toLocaleDateString()}</span>
                )}
              </div>
              <ProjectCard projinfo={suggestion} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
