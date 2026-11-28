import React, { useState, useEffect } from "react";
import { Search, X, RotateCcw, Tags } from "lucide-react";
import axios from "axios";
import ProjectCard from "./ProjectCard";
import { PageHeader } from "./brand";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { EmptyState } from "./ui/empty-state";
import { BACKEND_URL } from "../lib/backend";

const TECH_TILES = [
  {
    key: "python",
    label: "Python",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Python-logo-notext.svg/800px-Python-logo-notext.svg.png",
  },
  {
    key: "java",
    label: "Java",
    img: "https://cdn4.iconfinder.com/data/icons/logos-and-brands/512/181_Java_logo_logos-512.png",
  },
  {
    key: "cpp",
    label: "C++",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/ISO_C%2B%2B_Logo.svg/1200px-ISO_C%2B%2B_Logo.svg.png",
  },
  {
    key: "javascript",
    label: "JavaScript",
    img: "https://www.freepnglogos.com/uploads/javascript-png/javascript-logo-transparent-logo-javascript-images-3.png",
  },
  {
    key: "mern",
    label: "MERN",
    img: "https://inzint.com/wp-content/uploads/2023/02/Features-of-Mern-stack-development-services-You-Should-Know-1.png",
  },
];

export default function ProjectDisplay({ handleskillprj, handleclick, handleskillList }) {
  const [suggestions, setSuggestions] = useState([]);
  const [searchterm, setSearchterm] = useState("");
  const [randomprj, setRandomprj] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tags, setTags] = useState([]);

  const handlesearchchange = (event) => {
    event.preventDefault();
    const inputValue = event.target.value;
    axios
      .get(
        `${BACKEND_URL}/en/getskills?term=${encodeURIComponent(
          inputValue
        )}&languages=${tags}`
      )
      .then(function (result) {
        setSuggestions(result.data);
      })
      .catch(function (error) {
        console.error("Error: ", error);
      });

    setSearchterm(event.target.value);
  };

  useEffect(() => {
    const getmostlikedprj = async () => {
      try {
        const response = await axios.get(
          `${BACKEND_URL}/en/getmostlikedprj`
        );
        setRandomprj(response.data);
      } catch (error) {
        console.error("Error occurred:", error);
      } finally {
        setLoading(false);
      }
    };

    getmostlikedprj();
  }, []);

  const handleKeyDown = (data) => {
    addTag(data);
    setSuggestions([]);
    setSearchterm("");
  };

  const addTag = (tagText) => {
    setTags((prevTags) => (prevTags.includes(tagText) ? prevTags : [...prevTags, tagText]));
  };

  const removeTag = (index) => {
    setTags((prevTags) => prevTags.filter((_, i) => i !== index));
  };

  const submitTags = () => {
    if (handleskillList) handleskillList(tags);
  };

  const clearAll = () => {
    setTags([]);
    setSearchterm("");
    setSuggestions([]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explore"
        title={<>Browse by <span className="text-gradient">stack & skill</span></>}
        description="Various projects in top technologies — pick a stack or search by tags."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {TECH_TILES.map((t) => (
          <button
            key={t.key}
            onClick={() => handleskillprj && handleskillprj(t.key)}
            className="card-lift group overflow-hidden rounded-2xl border border-border/70 bg-card text-center"
          >
            <div className="flex aspect-square items-center justify-center bg-muted/40 p-4">
              <img
                src={t.img}
                alt={`${t.label} projects`}
                loading="lazy"
                className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="font-display px-2 py-2.5 text-sm font-semibold">{t.label}</div>
          </button>
        ))}
        <div className="flex items-center justify-center rounded-2xl border border-dashed bg-muted/30 px-2 py-6 text-center text-xs font-semibold text-muted-foreground">
          AND MANY MORE
        </div>
      </div>

      <Card className="rounded-2xl">
        <CardContent className="space-y-3 p-4">
          <p className="font-display flex items-center gap-2 text-sm font-semibold">
            <Tags className="h-4 w-4 text-primary" />
            Search for tags
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                id="searchInputId"
                value={searchterm}
                placeholder="Add tags..."
                onChange={handlesearchchange}
                className="rounded-full pl-8"
              />
              {suggestions.length > 0 && (
                <ul className="absolute z-10 mt-1 max-h-44 w-full overflow-auto rounded-xl border border-border/70 bg-background text-sm shadow-lg">
                  {suggestions.map((suggestion, index) => (
                    <li key={index}>
                      <button
                        type="button"
                        className="w-full px-3 py-1.5 text-left hover:bg-muted"
                        onClick={() => handleKeyDown(suggestion)}
                      >
                        {suggestion}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex gap-2">
              <Button onClick={submitTags} className="rounded-full">
                <Search className="h-4 w-4" />
                Search
              </Button>
              {tags.length > 0 && (
                <Button variant="outline" onClick={clearAll} className="rounded-full">
                  <RotateCcw className="h-4 w-4" />
                  Clear
                </Button>
              )}
            </div>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <Badge key={`${tag}-${index}`} variant="secondary" className="gap-1.5 rounded-full py-1 pl-3">
                  #{tag}
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-muted-foreground/20"
                    onClick={() => removeTag(index)}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        {["#python", "pythondeveloper", "#java", "#mern", "#javascript"].map((t) => (
          <Badge key={t} variant="outline" className="rounded-full">
            {t}
          </Badge>
        ))}
      </div>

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
      ) : randomprj.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Check back later for the most-liked projects."
          action={
            <Button variant="outline" size="sm" onClick={clearAll} className="rounded-full">
              <RotateCcw className="h-4 w-4" />
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {randomprj.map((suggestion) => (
            <div
              key={suggestion._id}
              onClick={() => handleclick && handleclick(suggestion._id)}
              className="cursor-pointer"
            >
              <ProjectCard projinfo={suggestion} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
