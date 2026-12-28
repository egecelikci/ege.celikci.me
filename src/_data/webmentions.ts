/**
 * Webmentions for the build, synced incrementally from webmention.io into `_cache/webmentions_store.json`.
 * @module
 */

import { join } from "node:path";
import { loadState, saveState, StateError } from "../../lib/cache.ts";
import { isProduction } from "../../lib/env.ts";
import { WebmentionFeedSchema } from "../../lib/schemas.ts";
import {
  type FetchPage,
  publicFeed,
  syncWebmentions,
} from "../../lib/webmentions.ts";
import type { WebmentionFeed } from "../types/index.ts";
import site from "./site.ts";

// A missing .env is normal in CI, where the variables come from the environment.
try {
  process.loadEnvFile();
} catch {
  /* no .env */
}

const CACHE_FILE = join(process.cwd(), "_cache", "webmentions_store.json");
const API = "https://webmention.io/api/mentions.jf2";
const USER_AGENT = "ege.celikci.me/1.0 (ege@celikci.me)";

/**
 * Fetch one page straight from the network.
 *
 * Fetches directly so the token stays out of shared HTTP wrappers and retry logs.
 */
function pageFetcher(token: string, domain: string): FetchPage {
  return async (params) => {
    params.set("domain", domain);
    params.set("token", token);
    try {
      const res = await fetch(`${API}?${params}`, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        console.warn(`[webmentions] ⚠️ HTTP ${res.status}`);
        await res.body?.cancel();
        return null;
      }
      return await res.json();
    } catch (error) {
      console.warn(`[webmentions] ⚠️ ${(error as Error).name}`);
      return null;
    }
  };
}

async function getWebmentionsData(): Promise<WebmentionFeed> {
  const empty: WebmentionFeed = {
    schemaVersion: 1,
    children: [],
    lastFetched: null,
  };
  let stored: WebmentionFeed;
  try {
    stored = await loadState(CACHE_FILE, empty, WebmentionFeedSchema);
  } catch (error) {
    // Unlike the jobs' tracked files, this store lives in _cache and webmention.io can rebuild it, so starting over beats failing the build.
    if (!(error instanceof StateError)) throw error;
    console.warn(`[webmentions] ⚠️ ${error.message}; re-syncing from scratch`);
    stored = empty;
  }

  if (!isProduction) {
    return stored;
  }

  const token = process.env.WEBMENTION_IO_TOKEN;
  if (!token || !site.host) {
    console.warn("[webmentions] ⚠️ No token configured, using the cache");
    return stored;
  }

  try {
    const result = await syncWebmentions(stored, pageFetcher(token, site.host));
    if (result.dropped > 0) {
      console.warn(
        `[webmentions] ⚠️ Skipped ${result.dropped} unsupported or malformed mentions`,
      );
    }
    if (result.feed === stored) {
      console.log("[webmentions] ℹ️ No new webmentions");
      return stored;
    }
    await saveState(CACHE_FILE, result.feed, WebmentionFeedSchema);
    console.log(
      `[webmentions] ✅ Added ${result.added}, updated ${result.updated}; ${result.feed.children.length} total`,
    );
    return result.feed;
  } catch (error) {
    console.warn(
      `[webmentions] ⚠️ Sync failed, keeping the cache: ${
        (error as Error).message
      }`,
    );
    return stored;
  }
}

export default publicFeed(await getWebmentionsData());
