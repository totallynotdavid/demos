import type { Post } from "$lib/types";
import { postBodyText } from "$lib/utils/text";
import type { Component } from "svelte";
import { render } from "svelte/server";

import type { PageServerLoad } from "./$types";

interface PostMetadata {
  title?: string;
  excerpt?: string;
  date?: string;
  tags?: string[];
  published?: boolean;
}

interface PostModule {
  default: Component;
  metadata?: PostMetadata;
}

const postModules = import.meta.glob<PostModule>("./blog/*/+page.svx", {
  eager: true,
});

export const load: PageServerLoad = async () => {
  const posts: Post[] = [];

  for (const path in postModules) {
    const module = postModules[path];
    const metadata = module.metadata || {};

    if (metadata.published === false) continue;

    const slug = path.replace(/^\.\/blog\//, "").replace(/\/\+page\.svx$/, "");

    posts.push({
      slug,
      title: metadata.title || "Untitled",
      excerpt: metadata.excerpt || "",
      date: metadata.date || new Date().toISOString(),
      tags: metadata.tags || [],
      published: true,
      content: postBodyText(render(module.default).body),
    });
  }

  posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return { posts };
};
