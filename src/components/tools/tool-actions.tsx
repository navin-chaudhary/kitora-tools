"use client";

import { Heart, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Tool } from "@/lib/tools/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/store/favorites";
import { copyToClipboard, cn } from "@/lib/utils";

export function ToolActions({ tool }: { tool: Tool }) {
  const { has, toggle } = useFavorites();
  const favorited = has(tool.slug);

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: tool.name, text: tool.description, url });
        return;
      } catch {
        /* fall through */
      }
    }
    const ok = await copyToClipboard(url);
    toast[ok ? "success" : "error"](ok ? "Link copied" : "Could not copy link");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tool.isAi && (
        <Badge variant="ai" className="gap-1">
          <Sparkles className="h-3 w-3" /> Uses AI
        </Badge>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          toggle(tool.slug);
          toast.success(favorited ? "Removed from favorites" : "Added to favorites");
        }}
      >
        <Heart className={cn("h-4 w-4", favorited && "fill-primary text-primary")} />
        {favorited ? "Favorited" : "Favorite"}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={share}>
        <Share2 className="h-4 w-4" />
        Share
      </Button>
    </div>
  );
}
