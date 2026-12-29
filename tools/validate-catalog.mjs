// Validates extensions.json tokens before HTML/CSS interpolation in tools/build.mjs. No dependencies.

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const PRIVACY_PATH_PATTERN = /^[a-z0-9]+(?:[/-][a-z0-9]+)*\.html$/;
const STORE_HOSTNAME = "chromewebstore.google.com";

/**
 * Validates all extension catalog entries against strict token and URL allowlists.
 * Throws an Error on the first invalid or duplicate field.
 */
export function validateCatalog(catalog) {
  if (!catalog || !Array.isArray(catalog.groups)) {
    throw new Error("Catalog must contain a groups array.");
  }

  const seenIds = new Set();

  for (const [groupIndex, group] of catalog.groups.entries()) {
    if (!group || !Array.isArray(group.extensions)) {
      throw new Error(`Catalog group at index ${groupIndex} must contain an extensions array.`);
    }

    for (const [extIndex, ext] of group.extensions.entries()) {
      const label = `group[${groupIndex}].extensions[${extIndex}]`;
      if (!ext || typeof ext !== "object") {
        throw new Error(`Invalid extension entry at ${label}.`);
      }

      if (typeof ext.id !== "string" || !SLUG_PATTERN.test(ext.id)) {
        throw new Error(`Invalid extension id at ${label}: ${JSON.stringify(ext.id)}`);
      }
      if (seenIds.has(ext.id)) {
        throw new Error(`Duplicate extension id: ${JSON.stringify(ext.id)}`);
      }
      seenIds.add(ext.id);

      if (typeof ext.light !== "string" || !HEX_COLOR_PATTERN.test(ext.light)) {
        throw new Error(`Invalid light color for ${ext.id}: ${JSON.stringify(ext.light)}`);
      }
      if (typeof ext.dark !== "string" || !HEX_COLOR_PATTERN.test(ext.dark)) {
        throw new Error(`Invalid dark color for ${ext.id}: ${JSON.stringify(ext.dark)}`);
      }

      if (ext.privacy !== undefined) {
        if (typeof ext.privacy !== "string" || !PRIVACY_PATH_PATTERN.test(ext.privacy)) {
          throw new Error(`Invalid privacy path for ${ext.id}: ${JSON.stringify(ext.privacy)}`);
        }
      }

      if (ext.support !== undefined) {
        if (typeof ext.support !== "string" || !SLUG_PATTERN.test(ext.support)) {
          throw new Error(`Invalid support anchor for ${ext.id}: ${JSON.stringify(ext.support)}`);
        }
      }

      if (ext.store !== undefined) {
        if (typeof ext.store !== "string") {
          throw new Error(`Invalid store URL for ${ext.id}: ${JSON.stringify(ext.store)}`);
        }
        let parsedStoreUrl;
        try {
          parsedStoreUrl = new URL(ext.store);
        } catch {
          throw new Error(`Invalid store URL for ${ext.id}: ${JSON.stringify(ext.store)}`);
        }
        if (parsedStoreUrl.protocol !== "https:" || parsedStoreUrl.hostname !== STORE_HOSTNAME) {
          throw new Error(
            `Invalid store URL for ${ext.id}: must use https://${STORE_HOSTNAME}/ (got ${JSON.stringify(ext.store)})`,
          );
        }
      }
    }
  }
}
