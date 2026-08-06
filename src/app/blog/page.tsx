import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { StaticPage } from "@/components/layout/static-page";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublishedPosts } from "@/lib/blog/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Tips and guides from Kitora — JSON workflows, SEO checklists, AI coding assistants, and more.",
  openGraph: {
    title: "Blog – Kitora",
    description: "Developer tips, SEO guides, and tool workflows.",
  },
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <StaticPage
      title="Blog"
      description="Guides, checklists, and workflows for developers using Kitora."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Blog" },
      ]}
      wide
    >
      {posts.length === 0 ? (
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>No posts yet</CardTitle>
            <CardDescription>
            Blog posts are published by the Kitora team. Once a post is published, it will appear here.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group block h-full">
              <Card className="h-full rounded-2xl transition-colors group-hover:border-primary/40">
                <CardHeader>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {post.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <CardTitle className="group-hover:text-primary">{post.title}</CardTitle>
                  <CardDescription>{post.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(post.publishedAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {post.readTime}
                    </span>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Read article{" "}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </StaticPage>
  );
}
