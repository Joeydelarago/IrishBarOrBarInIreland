import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_FALLBACK_FOLDER,
  buildImageEntriesFromModules,
  extractDescriptionFromImagePath,
  getUtcFolderName,
  selectDailyEntries
} from "../src/lib/contentData.js";

test("extractDescriptionFromImagePath reads the location from the filename", () => {
  assert.equal(extractDescriptionFromImagePath("001_Kitties.jpg"), "Kitties");
  assert.equal(extractDescriptionFromImagePath("003_De Barra's, Clonakilty.jpg"), "De Barra's, Clonakilty");
});

test("getUtcFolderName formats UTC dates as dd-mm-yyyy", () => {
  const folderName = getUtcFolderName(new Date("2026-05-17T23:30:00-05:00"));

  assert.equal(folderName, "18-05-2026");
});

test("buildImageEntriesFromModules discovers dated folder content", () => {
  const entries = buildImageEntriesFromModules({
    "../images/17-05-2026/bars-in-ireland/001_MuttonLane.jpg": "/assets/mutton.jpg",
    "../images/17-05-2026/irish-bars-abroad/001_Kitties.jpg": "/assets/kitties.jpg"
  });

  assert.equal(entries[0].folderName, "17-05-2026");
  assert.equal(entries[0].index, 1);
  assert.equal(entries[0].description, "MuttonLane");
  assert.equal(entries[1].description, "Kitties");
});

test("selectDailyEntries falls back to the default date folder", () => {
  const entries = [
    {
      id: `${DEFAULT_FALLBACK_FOLDER}:bar-in-ireland:1`,
      folderName: DEFAULT_FALLBACK_FOLDER,
      category: "bar-in-ireland",
      index: 1,
      imagePath: "/assets/001_MuttonLane.jpg",
      description: "MuttonLane"
    }
  ];

  const selected = selectDailyEntries(entries, "18-05-2026");
  assert.equal(selected[0].folderName, DEFAULT_FALLBACK_FOLDER);
});
