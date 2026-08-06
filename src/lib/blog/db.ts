import { prisma } from "@/lib/db/prisma";

export type PublishedBlogPost = {
  slug: string;
  title: string;
  description: string;
  content: string;
  author: string;
  tags: string[];
  publishedAt: string;
  readTime: string;
};

function estimateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

function serializePost(post: {
  slug: string;
  title: string;
  description: string;
  content: string;
  author: string;
  tags: unknown;
  publishedAt: Date;
}): PublishedBlogPost {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    content: post.content,
    author: post.author,
    tags: Array.isArray(post.tags) ? (post.tags as string[]) : [],
    publishedAt: post.publishedAt.toISOString(),
    readTime: estimateReadTime(post.content),
  };
}

export async function getPublishedPosts(): Promise<PublishedBlogPost[]> {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return posts.map(serializePost);
}

export async function getPostBySlug(slug: string): Promise<PublishedBlogPost | null> {
  const post = await prisma.blogPost.findFirst({
    where: { slug, published: true },
  });
  return post ? serializePost(post) : null;
}
