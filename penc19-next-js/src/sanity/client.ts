import "server-only";

import { createClient, type QueryParams } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "wxunedzh";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion = "2025-01-01";

/** Public, read-only client for published content. */
export const client = createClient({ projectId, dataset, apiVersion, useCdn: false });

let _writeClient: ReturnType<typeof createClient> | null = null;

/**
 * Authenticated client for visit requests, registrations, contributions and
 * messages. Needs SANITY_API_WRITE_TOKEN (an Editor token) on the server.
 */
export function writeClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token) throw new Error("SANITY_API_WRITE_TOKEN is not set");
  if (!_writeClient) {
    _writeClient = createClient({ projectId, dataset, apiVersion, useCdn: false, token, perspective: "published" });
  }
  return _writeClient;
}

export async function sanityFetch<T>({
  query,
  params = {},
  tags,
  revalidate,
}: {
  query: string;
  params?: QueryParams;
  tags?: string[];
  revalidate?: number;
}) {
  return client.fetch<T>(query, params, {
    next: { revalidate: revalidate ?? (process.env.NODE_ENV === "development" ? 30 : 60), tags },
  });
}
