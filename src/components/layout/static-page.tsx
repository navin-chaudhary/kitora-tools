import { Breadcrumbs, type Crumb } from "@/components/layout/breadcrumbs";

type StaticPageProps = {
  title: string;
  description?: string;
  breadcrumbs: Crumb[];
  children: React.ReactNode;
  wide?: boolean;
};

export function StaticPage({ title, description, breadcrumbs, children, wide }: StaticPageProps) {
  return (
    <div className={`mx-auto px-4 py-10 sm:px-6 ${wide ? "max-w-7xl" : "max-w-3xl"}`}>
      <Breadcrumbs items={breadcrumbs} />
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-3 text-lg text-muted-foreground">{description}</p>
        ) : null}
      </header>
      {children}
    </div>
  );
}

export function ProseSection({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
      {title ? <h2 className="mb-4 text-xl font-semibold">{title}</h2> : null}
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ol]:space-y-2 [&_ol]:pl-1 [&_p+p]:mt-4 [&_strong]:text-foreground [&_ul]:space-y-2 [&_ul]:pl-1">
        {children}
      </div>
    </section>
  );
}
