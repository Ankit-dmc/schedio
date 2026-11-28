import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

export function Spinner({ className, ...props }) {
  return <Loader2 className={cn("h-4 w-4 animate-spin", className)} {...props} />;
}

export function PageLoader({ label = "Loading..." }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
