import Link from "next/link";
import { FileQuestion, Home, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card">
        <FileQuestion className="h-8 w-8 text-primary" />
      </div>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted-foreground">
        The page you are looking for does not exist or may have moved. Try searching the tools
        directory or head back home.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/">
            <Home className="h-4 w-4" />
            Go home
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/tools">
            <Wrench className="h-4 w-4" />
            Browse tools
          </Link>
        </Button>
      </div>
    </div>
  );
}
