import type { ReactNode } from "react";
import { Link, type LinkProps } from "react-router";

// A link that looks like a Button.
// Use this for navigation (<a>), and <Button> for actions (<button>).
// Putting a <Button> inside a <Link> is invalid HTML, so we avoid it.

type ButtonLinkVariant = "primary" | "secondary" | "ghost" | "light";
type ButtonLinkSize = "sm" | "md" | "lg";

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonLinkVariant;
  size?: ButtonLinkSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
}

const variants: Record<ButtonLinkVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary",
  secondary:
    "border border-border bg-white text-text-primary hover:bg-slate-50 focus-visible:ring-primary",
  ghost: "text-text-secondary hover:bg-slate-100 focus-visible:ring-primary",
  // For dark backgrounds (like the hero slider)
  light: "bg-white text-primary hover:bg-primary-light focus-visible:ring-white",
};

const sizes: Record<ButtonLinkSize, string> = {
  sm: "h-8 px-3 text-xs rounded-md gap-1.5",
  md: "h-10 px-4 text-sm rounded-lg gap-2",
  lg: "h-12 px-6 text-base rounded-lg gap-2",
};

export default function ButtonLink({
  variant = "primary",
  size = "md",
  fullWidth = false,
  leftIcon,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={[
        "inline-flex items-center justify-center font-medium whitespace-nowrap",
        "transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        variants[variant],
        sizes[size],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
      {children}
    </Link>
  );
}
