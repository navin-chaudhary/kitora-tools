"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type BlogPost = {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  author: string;
  tags: string[];
  published: boolean;
  publishedAt: string;
};

const emptyForm = {
  slug: "",
  title: "",
  description: "",
  content: "",
  author: "Kitora Team",
  tags: "",
  published: true,
};

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function loadPosts() {
    return fetch("/api/admin/blog")
      .then((r) => r.json())
      .then((d) => setPosts(d.posts ?? []));
  }

  useEffect(() => {
    loadPosts().finally(() => setLoading(false));
  }, []);

  function slugify(text: string) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function startCreate() {
    setEditingId("new");
    setForm(emptyForm);
  }

  function startEdit(post: BlogPost) {
    setEditingId(post.id);
    setForm({
      slug: post.slug,
      title: post.title,
      description: post.description,
      content: post.content,
      author: post.author,
      tags: post.tags.join(", "),
      published: post.published,
    });
  }

  function updateTitle(title: string) {
    setForm((f) => ({
      ...f,
      title,
      // Auto-generate URL slug from title when creating a new post
      ...(editingId === "new" ? { slug: slugify(title) } : {}),
    }));
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function savePost() {
    setSaving(true);
    try {
      const tags = form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        slug: form.slug,
        title: form.title,
        description: form.description,
        content: form.content,
        author: form.author,
        tags,
        published: form.published,
      };

      const res = await fetch("/api/admin/blog", {
        method: editingId === "new" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId === "new" ? payload : { id: editingId, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Save failed");
        return;
      }

      await loadPosts();
      cancelEdit();
      toast.success(editingId === "new" ? "Post created" : "Post updated");
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const res = await fetch("/api/admin/blog", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Delete failed");
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) cancelEdit();
    toast.success("Post deleted");
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading blog posts…</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Blog</h1>
          <p className="mt-1 text-muted-foreground">Create and manage published blog posts.</p>
        </div>
        {!editingId && (
          <Button onClick={startCreate}>
            <Plus className="h-4 w-4" />
            New post
          </Button>
        )}
      </div>

      {editingId && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId === "new" ? "Create post" : "Edit post"}</CardTitle>
            <CardDescription>Markdown content is supported in the body field.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => updateTitle(e.target.value)}
                  placeholder="Page title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL)</Label>
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="my-post-slug"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="min-h-[80px]"
                placeholder="Short summary shown in listings and SEO…"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                className="min-h-[240px] font-mono text-sm"
                placeholder="Write your post in Markdown…"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="author">Author</Label>
                <Input
                  id="author"
                  value={form.author}
                  onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                  placeholder="Author name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={form.tags}
                  onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                  placeholder="JSON, SEO, AI"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.published}
                onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))}
              />
              <Label>Published</Label>
            </div>
            <div className="flex gap-2">
              <Button onClick={savePost} disabled={saving}>
                {saving ? "Saving…" : "Save post"}
              </Button>
              <Button variant="outline" onClick={cancelEdit}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{posts.length} posts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {posts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No posts yet. Click <strong>New post</strong> to write one. Toggle{" "}
              <strong>Published</strong> so it appears on the public /blog page.
            </p>
          ) : (
            posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{post.title}</p>
                    {post.published ? (
                      <Badge variant="success">Published</Badge>
                    ) : (
                      <Badge variant="outline">Draft</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">/{post.slug}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(post)}>
                    <Pencil className="h-3 w-3" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deletePost(post.id, post.title)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
