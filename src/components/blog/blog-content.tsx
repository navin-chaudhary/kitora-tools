import Link from "next/link";

function renderInline(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isExternal = href.startsWith("http");
      if (isExternal) {
        return (
          <a
            key={i}
            href={href}
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        );
      }
      return (
        <Link key={i} href={href} className="text-primary hover:underline">
          {label}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function BlogContent({ content }: { content: string }) {
  const blocks = content.split("\n\n");

  return (
    <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={i} className="mt-8 text-xl font-semibold text-foreground first:mt-0">
              {trimmed.slice(3)}
            </h2>
          );
        }

        if (trimmed.startsWith("**") && trimmed.endsWith("**") && !trimmed.includes("\n")) {
          const label = trimmed.slice(2, -2);
          return (
            <p key={i}>
              <strong className="text-foreground">{label}</strong>
            </p>
          );
        }

        if (/^\d+\.\s/.test(trimmed)) {
          const items = trimmed.split("\n").filter(Boolean);
          return (
            <ol key={i} className="list-decimal space-y-2 pl-5">
              {items.map((item, j) => (
                <li key={j}>{renderInline(item.replace(/^\d+\.\s*/, ""))}</li>
              ))}
            </ol>
          );
        }

        if (trimmed.startsWith("- ")) {
          const items = trimmed.split("\n").filter(Boolean);
          return (
            <ul key={i} className="list-disc space-y-2 pl-5">
              {items.map((item, j) => (
                <li key={j}>{renderInline(item.replace(/^-\s*/, ""))}</li>
              ))}
            </ul>
          );
        }

        const boldLead = trimmed.match(/^\*\*([^*]+)\*\*\s*—\s*([\s\S]+)$/);
        if (boldLead) {
          return (
            <p key={i}>
              <strong className="text-foreground">{boldLead[1]}</strong>
              {" — "}
              {renderInline(boldLead[2])}
            </p>
          );
        }

        return <p key={i}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}
