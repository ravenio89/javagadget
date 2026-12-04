import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { Post } from "@/lib/types";
import { formatDate, stripHtml } from "@/lib/format";

export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group flex flex-col gap-3 rounded-[22px] border border-border/60 bg-card p-3 transition-all hover:border-foreground/25 hover:shadow-card"
    >
      <div className="aspect-[16/10] overflow-hidden rounded-[16px] bg-secondary">
        {post.image && (
          <img
            src={post.image}
            alt=""
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </div>
      <div className="space-y-1.5 px-1 pb-1">
        <p className="text-xs text-muted-foreground">{formatDate(post.date)}</p>
        <h3
          className="line-clamp-2 font-display text-base font-bold leading-snug text-foreground"
          dangerouslySetInnerHTML={{ __html: post.title }}
        />
        <p className="line-clamp-2 text-sm text-muted-foreground">{stripHtml(post.excerpt)}</p>
      </div>
    </Link>
  );
}

export function StatusBlock({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children && <div className="mt-3 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
