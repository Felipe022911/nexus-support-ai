import { cn } from "@/lib/utils";

export function NexusLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("h-10 w-10", className)}
      role="img"
      aria-label="NEXUS SUPPORT AI"
    >
      <defs>
        <linearGradient id="nexus-logo-gradient" x1="8" y1="6" x2="42" y2="44">
          <stop stopColor="var(--color-cyan)" />
          <stop offset="1" stopColor="var(--color-violet)" />
        </linearGradient>
      </defs>
      <path
        d="M24 3 42 13.5v21L24 45 6 34.5v-21L24 3Z"
        fill="var(--color-surface)"
        stroke="url(#nexus-logo-gradient)"
        strokeWidth="2"
      />
      <path
        d="M16 31V17l16 14V17"
        fill="none"
        stroke="url(#nexus-logo-gradient)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="12" r="3" fill="var(--color-cyan)" />
    </svg>
  );
}
