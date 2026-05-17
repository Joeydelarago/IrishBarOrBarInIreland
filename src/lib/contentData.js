import { parseIndexFromImagePath } from "./dailyGame.js";

export const DEFAULT_FALLBACK_FOLDER = "17-05-2026";
const CATEGORY_BY_FOLDER = {
  "bars-in-ireland": "bar-in-ireland",
  "irish-bars-abroad": "irish-bar-abroad"
};
const discoveredImageModules =
  typeof window !== "undefined"
    ? import.meta.glob("/src/images/**/*", {
        eager: true,
        query: "?url",
        import: "default"
      })
    : {};

export function getUtcFolderName(date = new Date()) {
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();

  return `${day}-${month}-${year}`;
}

export function extractDescriptionFromImagePath(imagePath) {
  const filename = imagePath.split("/").at(-1)?.split("?")[0] ?? "";
  const descriptionWithExtension = filename.replace(/^\d+_/, "");
  const description = descriptionWithExtension.replace(/\.[^.]+$/, "").replace(/_/g, " ").trim();

  if (!description) {
    throw new Error(`Image filename must contain a location description: ${filename}`);
  }

  return description;
}

export function buildImageEntriesFromModules(imageModules) {
  return Object.entries(imageModules).map(([sourcePath, assetUrl]) => {
    const normalizedPath = sourcePath.replace(/\\/g, "/");
    const match = normalizedPath.match(/\/images\/([^/]+)\/([^/]+)\/([^/]+)$/);

    if (!match) {
      throw new Error(`Discovered image path does not match expected dated folder structure: ${sourcePath}`);
    }

    const [, folderName, categoryFolder, filename] = match;
    const category = CATEGORY_BY_FOLDER[categoryFolder];

    if (!category) {
      throw new Error(`Unknown category folder: ${categoryFolder}`);
    }

    const index = parseIndexFromImagePath(filename);

    return {
      id: `${folderName}:${category}:${index}`,
      folderName,
      category,
      index,
      imagePath: assetUrl,
      description: extractDescriptionFromImagePath(filename)
    };
  });
}

export function selectDailyEntries(entries, folderName, fallbackFolderName = DEFAULT_FALLBACK_FOLDER) {
  const selected = entries.filter((entry) => entry.folderName === folderName);

  if (selected.length > 0) {
    return selected;
  }

  const fallback = entries.filter((entry) => entry.folderName === fallbackFolderName);

  if (fallback.length === 0) {
    throw new Error(`No images found for ${folderName} or fallback ${fallbackFolderName}.`);
  }

  return fallback;
}

export function loadDailyFolderEntries(
  date = new Date(),
  fallbackFolderName = DEFAULT_FALLBACK_FOLDER,
  imageModules = discoveredImageModules
) {
  const entries = buildImageEntriesFromModules(imageModules);
  return selectDailyEntries(entries, getUtcFolderName(date), fallbackFolderName);
}
