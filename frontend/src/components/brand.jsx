import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "./ui/button";

export function BrandMark({ size = 32 }) {
  return (
    <span
      className="bg-brand-gradient grid shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/25"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2.5 20 7v6c0 5-3.5 8.2-8 9.5C7.5 21.2 4 18 4 13V7l8-4.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M8.5 12.2l2.4 2.4 4.6-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Brand({ onClick, compact = false }) {
  const navigate = useNavigate();
  const go = () => (onClick ? onClick() : navigate("/"));
  return (
    <button onClick={go} className="group flex items-center gap-2.5 outline-none" aria-label="Schedio home">
      <BrandMark />
      {!compact && (
        <span className="flex flex-col items-start leading-none">
          <span className="font-display text-[17px] font-bold tracking-tight">Schedio</span>
          <span className="text-[11px] font-medium text-muted-foreground">Talent, trusted</span>
        </span>
      )}
    </button>
  );
}

export function PageHeader({ title, description, actions, backTo, eyebrow }) {
  const navigate = useNavigate();
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-3">
        {backTo && (
          <Button variant="outline" size="icon" onClick={() => navigate(backTo)} aria-label="Go back" className="mt-0.5 rounded-full">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        <div>
          {eyebrow && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
          )}
          <h1 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-[28px]">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
