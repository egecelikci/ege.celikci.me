/**
 * Shared template helpers wired to site metadata.
 *
 * Implementations live in `lib/template-filters.ts` so they never read `src/_data` directly.
 */

import { createFilters } from "../lib/template-filters.ts";
import author from "../src/_data/author.ts";
import git from "../src/_data/git.ts";
import site from "../src/_data/site.ts";

export const filters = createFilters({ site, author, git });
