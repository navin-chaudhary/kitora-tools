import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/session";
import { prisma, writeAudit } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";

function serializePost(p: {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  author: string;
  tags: unknown;
  coverImage: string | null;
  published: boolean;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    content: p.content,
    author: p.author,
    tags: Array.isArray(p.tags) ? (p.tags as string[]) : [],
    coverImage: p.coverImage ?? undefined,
    published: p.published,
    publishedAt: p.publishedAt.toISOString(),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export async function GET() {
  try {
    await requireAdmin();
    const posts = await prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" } });
    return NextResponse.json({ posts: posts.map(serializePost) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load posts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = z
      .object({
        slug: z.string().min(1).max(191),
        title: z.string().min(1),
        description: z.string().min(1),
        content: z.string().min(1),
        author: z.string().optional(),
        tags: z.array(z.string()).default([]),
        coverImage: z.string().optional(),
        published: z.boolean().default(true),
        publishedAt: z.string().datetime().optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const existing = await prisma.blogPost.findUnique({ where: { slug: body.data.slug } });
    if (existing) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    }

    const post = await prisma.blogPost.create({
      data: {
        slug: body.data.slug.trim(),
        title: body.data.title.trim(),
        description: body.data.description.trim(),
        content: body.data.content,
        author: body.data.author?.trim() || "Kitora Team",
        tags: body.data.tags,
        coverImage: body.data.coverImage || null,
        published: body.data.published,
        publishedAt: body.data.publishedAt ? new Date(body.data.publishedAt) : new Date(),
      },
    });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.blog_create",
      target: post.slug,
    });

    return NextResponse.json({ post: serializePost(post) }, { status: 201 });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Create failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = z
      .object({
        id: z.string().min(1),
        slug: z.string().min(1).max(191).optional(),
        title: z.string().min(1).optional(),
        description: z.string().min(1).optional(),
        content: z.string().min(1).optional(),
        author: z.string().optional(),
        tags: z.array(z.string()).optional(),
        coverImage: z.string().nullable().optional(),
        published: z.boolean().optional(),
        publishedAt: z.string().datetime().optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const existing = await prisma.blogPost.findUnique({ where: { id: body.data.id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (body.data.slug && body.data.slug !== existing.slug) {
      const slugTaken = await prisma.blogPost.findUnique({ where: { slug: body.data.slug } });
      if (slugTaken) {
        return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
      }
    }

    const post = await prisma.blogPost.update({
      where: { id: body.data.id },
      data: {
        ...(body.data.slug !== undefined ? { slug: body.data.slug.trim() } : {}),
        ...(body.data.title !== undefined ? { title: body.data.title.trim() } : {}),
        ...(body.data.description !== undefined ? { description: body.data.description.trim() } : {}),
        ...(body.data.content !== undefined ? { content: body.data.content } : {}),
        ...(body.data.author !== undefined ? { author: body.data.author.trim() } : {}),
        ...(body.data.tags !== undefined ? { tags: body.data.tags } : {}),
        ...(body.data.coverImage !== undefined ? { coverImage: body.data.coverImage } : {}),
        ...(body.data.published !== undefined ? { published: body.data.published } : {}),
        ...(body.data.publishedAt !== undefined
          ? { publishedAt: new Date(body.data.publishedAt) }
          : {}),
      },
    });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.blog_update",
      target: post.slug,
    });

    return NextResponse.json({ post: serializePost(post) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = z.object({ id: z.string().min(1) }).safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const existing = await prisma.blogPost.findUnique({ where: { id: body.data.id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    await prisma.blogPost.delete({ where: { id: body.data.id } });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.blog_delete",
      target: existing.slug,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
