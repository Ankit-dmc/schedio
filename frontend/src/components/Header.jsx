import React from "react";
import { useNavigate } from "react-router-dom";
import { Search, LogOut, User as UserIcon } from "lucide-react";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import {

  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { BACKEND_URL } from "../lib/backend";

function initialsOf(name = "") {
  const parts = String(name || "").trim().split(/\s+/);
  if (!parts[0]) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Standalone shadcn header. Props are optional so existing usages keep working.
// When `user` + `onLogout` are provided it behaves like AppTopbar.
export default function Header({ user, onLogout, onSearch, onNavigate, nav = [] }) {
  const navigate = useNavigate();
  const [term, setTerm] = React.useState("");

  const go = (to) => {
    if (onNavigate) onNavigate(to);
    else navigate(to);
  };

  const submitSearch = (e) => {
    e?.preventDefault();
    if (onSearch) onSearch(term);
  };

  const displayName = user?.student_name || user?.name || "";
  const displayEmail = user?.email_address || user?.email || "";
  const photo = user?.photo
    ? user.photo.startsWith("http") || user.photo.startsWith("/")
      ? user.photo
      : `${BACKEND_URL}/en/image/${user.photo}`
    : null;

  return (
    <header className="glass sticky top-0 z-40 w-full border-b border-border/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Brand />
        {nav.length > 0 && (
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {nav.map((item) => (
              <Button
                key={item.key}
                variant="ghost"
                size="sm"
                onClick={() => go(item.to ?? "/main")}
                className="rounded-full font-medium"
              >
                {item.label}
              </Button>
            ))}
          </nav>
        )}
        {onSearch && (
          <form onSubmit={submitSearch} className="relative ml-2 hidden w-full max-w-sm flex-1 sm:block">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for projects"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="rounded-full pl-8"
            />
          </form>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 rounded-full px-2">
                  <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                    {photo ? <AvatarImage src={photo} alt={displayName} /> : null}
                    <AvatarFallback className="bg-brand-gradient text-xs font-bold text-white">{initialsOf(displayName)}</AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[140px] truncate text-sm font-medium sm:block">
                    {displayName || "Account"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-2xl">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="truncate text-sm font-medium">{displayName}</span>
                    {displayEmail && (
                      <span className="truncate text-xs text-muted-foreground">{displayEmail}</span>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => go("/main")}>
                  <UserIcon className="h-4 w-4" />
                  My account
                </DropdownMenuItem>
                {onLogout && (
                  <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
                    <LogOut className="h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => go("/SignIn")} className="rounded-full">
                Sign in
              </Button>
              <Button size="sm" onClick={() => go("/wru")} className="rounded-full">
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>
      {onSearch && (
        <form onSubmit={submitSearch} className="relative mx-4 mb-2 sm:hidden">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search for projects"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="rounded-full pl-8"
          />
        </form>
      )}
    </header>
  );
}
