import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, User, Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";
import { Brand } from "./brand";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";

export default function CollegeHeader({
  takedata,
  handlesearch,
  toggleDashboard1,
  handlecollegedetail,
}) {
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const [formData] = useState({
    category: "Any",
    search: "",
  });
  const [searchterm, setSearchTerm] = useState("");

  React.useEffect(() => {
    takedata(formData);
  }, [formData, takedata]);

  const handlesearchchange = (event) => {
    setSearchTerm(event.target.value);
  };

  const projectadd = () => {
    window.open(`/ProjectUploadForm`, "_blank");
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  const submitSearch = () => {
    if (handlesearch && searchterm.trim() !== "") handlesearch(searchterm);
  };

  const dark = resolvedTheme === "dark";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
        <Brand onClick={handleLogoClick} />
        <div className="ml-2 hidden flex-1 items-center gap-2 md:flex">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search projects, students, skills..."
              value={searchterm}
              onChange={handlesearchchange}
              onKeyDown={(event) => {
                if (event.key === "Enter") submitSearch();
              }}
              className="rounded-full bg-muted/60 pl-9 pr-4"
            />
          </div>
          <Button variant="secondary" size="sm" onClick={submitSearch} className="rounded-full">
            Search
          </Button>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(dark ? "light" : "dark")}
            className="rounded-full"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button size="sm" onClick={projectadd} className="rounded-full shadow-lg shadow-indigo-600/25">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Project</span>
            <span className="sm:hidden">Add</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="College account" className="rounded-full">
                <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                  <AvatarFallback className="bg-brand-gradient text-xs font-bold text-white">
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-xl">
              <DropdownMenuLabel>College workspace</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  toggleDashboard1();
                  handlecollegedetail();
                }}
              >
                <User className="h-4 w-4" /> View profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={projectadd}>
                <Plus className="h-4 w-4" /> Add project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="border-t border-border/60 px-4 py-2 md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search projects, students, skills..."
            value={searchterm}
            onChange={handlesearchchange}
            onKeyDown={(event) => {
              if (event.key === "Enter") submitSearch();
            }}
            className="rounded-full bg-muted/60 pl-9"
          />
        </div>
      </div>
    </header>
  );
}
