import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Menu, User, Sparkles } from "lucide-react";
import { Brand } from "./brand";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { ThemeToggle } from "./theme-toggle";

export default function Header({ takedata, toggleDashboard1, handlehrdetail, toggleDashboard }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    type: "Project Search",
    search: "",
  });

  const handlesearchchange = (event) => {
    setFormData({ ...formData, search: event.target.value });
  };

  const handlesearch = () => {
    if (formData.search !== "") {
      takedata(formData);
    }
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 min-w-0 max-w-[1400px] items-center gap-2 px-4 sm:px-6">
        {toggleDashboard && (
          <Button variant="ghost" size="icon" onClick={toggleDashboard} aria-label="Toggle menu" className="rounded-full md:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        )}
        <Brand onClick={handleLogoClick} />
        <div className="ml-2 hidden min-w-0 items-center gap-2 lg:flex">
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData({ ...formData, type: value })}
          >
            <SelectTrigger className="w-[160px] rounded-full bg-muted/60">
              <SelectValue placeholder="Search type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Project Search">Project Search</SelectItem>
              <SelectItem value="Student Search">Student Search</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative w-72 lg:w-96">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for projects or students"
              value={formData.search}
              onChange={handlesearchchange}
              onKeyDown={(event) => {
                if (event.key === "Enter") handlesearch();
              }}
              className="rounded-full bg-muted/60 pl-9"
            />
          </div>
          <Button variant="secondary" size="sm" onClick={handlesearch} className="rounded-full">
            <Sparkles className="h-3.5 w-3.5" /> Search
          </Button>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Recruiter account" className="rounded-full">
                <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                  <AvatarFallback className="bg-brand-gradient text-xs font-bold text-white">
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-xl">
              <DropdownMenuLabel>Recruiter workspace</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  if (toggleDashboard1) toggleDashboard1();
                  if (handlehrdetail) handlehrdetail();
                }}
              >
                <User className="h-4 w-4" /> View profile
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="border-t border-border/60 px-4 py-2 lg:hidden">
        <div className="flex gap-2">
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData({ ...formData, type: value })}
          >
            <SelectTrigger className="w-[140px] rounded-full bg-muted/60">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Project Search">Projects</SelectItem>
              <SelectItem value="Student Search">Students</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search..."
              value={formData.search}
              onChange={handlesearchchange}
              onKeyDown={(event) => {
                if (event.key === "Enter") handlesearch();
              }}
              className="rounded-full bg-muted/60 pl-9"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
