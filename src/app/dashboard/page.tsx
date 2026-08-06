import Link from "next/link";
import { ArrowRight, Bot, Heart, Key, MessageSquare, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();

  const [totalRequests, favoritesCount, openSubmissions, recentRequests] = await Promise.all([
    prisma.aiRequest.count({ where: { userId: user!.id } }),
    prisma.favorite.count({ where: { userId: user!.id } }),
    prisma.submission.count({
      where: {
        userId: user!.id,
        status: { in: ["open", "in_progress"] },
      },
    }),
    prisma.aiRequest.findMany({
      where: { userId: user!.id },
      orderBy: { createdAt: "desc" },
      select: { toolName: true },
      take: 10,
    }),
  ]);

  const recentTools = [...new Set(recentRequests.map((r) => r.toolName))].slice(0, 5);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user!.name}</h1>
        <p className="mt-1 text-muted-foreground">Manage your account, API keys, and AI usage.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Bot className="h-4 w-4" /> AI Requests
            </CardDescription>
            <CardTitle className="text-2xl">{totalRequests}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard/history#ai">
                View history <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Heart className="h-4 w-4" /> Favorites
            </CardDescription>
            <CardTitle className="text-2xl">{favoritesCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard/tools">
                Browse tools <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> Open Submissions
            </CardDescription>
            <CardTitle className="text-2xl">{openSubmissions}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard/submissions">
                View submissions <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Key className="h-4 w-4" /> AI API Keys
            </CardDescription>
            <CardTitle className="text-2xl">
              {[
                user!.openaiApiKeyEnc,
                user!.groqApiKeyEnc,
                user!.geminiApiKeyEnc,
                user!.anthropicApiKeyEnc,
              ].filter(Boolean).length > 0 ? (
                <Badge variant="success">
                  {
                    [
                      user!.openaiApiKeyEnc,
                      user!.groqApiKeyEnc,
                      user!.geminiApiKeyEnc,
                      user!.anthropicApiKeyEnc,
                    ].filter(Boolean).length
                  }{" "}
                  set
                </Badge>
              ) : (
                <Badge variant="outline">Not set</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button size="sm" asChild>
              <Link href="/dashboard/api-keys">
                Manage keys <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardDescription className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> Recent Tools
          </CardDescription>
          <CardTitle className="text-base font-medium">
            {recentTools.length > 0 ? recentTools.join(", ") : "None yet"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button size="sm" asChild>
            <Link href="/dashboard/tools">
              Browse tools <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
          <CardDescription>Common tasks to get the most out of Kitora.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/tools">Open tools</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/profile">Edit profile</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/api-keys">API keys</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/history">Usage history</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/submissions">Submissions</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/settings">Change password</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
