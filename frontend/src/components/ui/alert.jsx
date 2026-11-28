import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

const alertVariants = cva("relative w-full rounded-lg border px-4 py-3 text-sm grid gap-1", {
  variants: {
    variant: {
      default: "bg-background text-foreground",
      destructive: "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive",
      success: "border-green-500/50 text-green-700 dark:text-green-400 [&>svg]:text-green-600",
    },
  },
  defaultVariants: { variant: "default" },
});

const icons = {
  default: Info,
  destructive: AlertTriangle,
  success: CheckCircle2,
};

export function Alert({ variant = "default", className, children, ...props }) {
  const Icon = icons[variant] || Info;
  return (
    <div role="alert" className={cn(alertVariants({ variant }), "flex items-start gap-2", className)} {...props}>
      <Icon className="h-4 w-4 mt-0.5 shrink-0" />
      <div className="flex-1">{children}</div>
    </div>
  );
}

export function AlertTitle({ className, ...props }) {
  // eslint-disable-next-line jsx-a11y/heading-has-content
  return <h5 className={cn("font-medium leading-none tracking-tight", className)} {...props} />;
}
export function AlertDescription({ className, ...props }) {
  return <div className={cn("text-sm [&_p]:leading-relaxed opacity-90", className)} {...props} />;
}
