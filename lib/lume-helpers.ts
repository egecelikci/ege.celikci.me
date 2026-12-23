/**
 * Direct access to Lume's registered template helpers so nested JSX components imported as ES modules can call them without prop-drilling `helpers`.
 */

type HelperRegistry = Lume.Site["renderer"]["helpers"];

let registry: HelperRegistry | undefined;

/** Capture the site's live helper map once during config setup. */
export function bindLumeHelpers(site: Pick<Lume.Site, "renderer">): void {
  registry = site.renderer.helpers;
}

/** Look up a registered Lume template helper by name. */
export function lumeHelper<K extends keyof Lume.Helpers>(
  name: K,
): Lume.Helpers[K] {
  const entry = registry?.get(name as string);
  if (!entry) {
    throw new Error(`Lume helper "${String(name)}" is not registered.`);
  }
  return entry[0] as unknown as Lume.Helpers[K];
}
