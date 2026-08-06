import { cn } from "@/lib/utils";

type KitoraLogoProps = {
  className?: string;
  title?: string;
};

/** Single-mark Kitora icon (inline SVG — avoids stale PNG cache). */
export function KitoraLogo({ className, title = "Kitora" }: KitoraLogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      role="img"
      aria-label={title}
    >
      <rect width="40" height="40" rx="10" fill="#0B1220" />
      <path
        d="M11 10.5c0-1.4 1.1-2.5 2.5-2.5h1.5c1.4 0 2.5 1.1 2.5 2.5v7.2l7.6-7.6a2.5 2.5 0 0 1 3.5 0l1.1 1.1a2.5 2.5 0 0 1 0 3.5L22.4 20l7.3 7.3a2.5 2.5 0 0 1 0 3.5l-1.1 1.1a2.5 2.5 0 0 1-3.5 0l-7.6-7.6v7.2c0 1.4-1.1 2.5-2.5 2.5h-1.5c-1.4 0-2.5-1.1-2.5-2.5v-19Z"
        fill="#14B8A6"
      />
      <path
        d="M20.4 20 21.7 17.6 23 20 25.4 21.3 23 22.6 21.7 25 20.4 22.6 18 21.3Z"
        fill="#99F6E4"
      />
    </svg>
  );
}
