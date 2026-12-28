import { getCollection, type CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

export function postSlug(post: BlogPost): string {
  return post.id.replace(/\.md$/i, "");
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection("blog", ({ data }) => !data.isDraft);

  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
