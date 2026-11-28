import { Inbox } from "lucide-react";

export function EmptyState({ icon: Icon = Inbox, title = "Nothing here", description, action, className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 px-6 py-14 text-center ${className}`}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function NothingHere({ label }) {
  return <EmptyState title={label || "Nothing here yet"} description="Items will appear here once available." />;
}
