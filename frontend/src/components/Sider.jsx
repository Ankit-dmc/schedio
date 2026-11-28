import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  FolderKanban,
  Compass,
  Heart,
  Info,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";

const DEFAULT_ITEMS = [
  { key: "home", label: "Home", icon: Home },
  { key: "my-project", label: "My project", icon: FolderKanban },
  { key: "explore", label: "Explore", icon: Compass },
  { key: "liked", label: "Liked Projects", icon: Heart },
  { key: "about", label: "About us", icon: Info },
];

// Sidebar as a shadcn Card of nav buttons.
// Props: active (key), onSelect(key) — both optional for standalone use.
export default function Sider({ active = "home", onSelect, items }) {
  const navigate = useNavigate();
  const list = items || DEFAULT_ITEMS;

  const handleSelect = (key) => {
    if (onSelect) onSelect(key);
    else if (key === "home") navigate("/main");
  };

  return (
    <Card className="glass w-full rounded-2xl">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          From Concept to Completion
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1 p-3 pt-0">
        <nav className="flex flex-col gap-1" aria-label="Student sections">
          {list.map((item) => {
            const Icon = item.icon || Home;
            const isActive = active === item.key;
            return (
              <Button
                key={item.key}
                variant={isActive ? "secondary" : "ghost"}
                className={`justify-start gap-2.5 rounded-xl font-medium ${isActive ? "ring-1 ring-primary/25" : ""}`}
                onClick={() => handleSelect(item.key)}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Button>
            );
          })}
        </nav>
        <Separator className="my-3" />
        <ul className="space-y-2 px-1 text-xs text-muted-foreground">
          {[
            "Code empowers evolution",
            "Where Imagination meets Achievement",
            "From Cool Concepts to Epic Realities",
            "Innovate through scripting",
          ].map((line) => (
            <li key={line} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// Named export for callers that prefer it.
export function StudentSider(props) {
  return <Sider {...props} />;
}
