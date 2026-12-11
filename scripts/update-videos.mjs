// Checks the YNV CIEGO YouTube channel for new uploads and adds them to data/videos.json.
// Uses YouTube's free public channel feed. No login or API key needed.
// Run: node scripts/update-videos.mjs

import { readFile, writeFile } from "node:fs/promises";

const CHANNEL_ID = "UCi3s4wyDotw-O9YC-MJdw2g";
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const DATA_FILE = new URL("../data/videos.json", import.meta.url);
const HIDDEN_FILE = new URL("../data/hidden.json", import.meta.url);

function decode(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

// "YNV CIEGO - Eventually (Official Music Video)" -> title "Eventually", kind "Official Music Video"
function cleanTitle(raw) {
  let t = decode(raw).trim();
  t = t.replace(/^ynv\s*ciego\s*[-–—:|]\s*/i, "");
  let kind = "Video";
  const m = t.match(/[(\[“"]?\s*(official music video|official video|lyric video|visualizer|official audio|audio)\s*[)\]”"]?/i);
  if (m) {
    kind = m[1].replace(/\b\w/g, (c) => c.toUpperCase());
    t = t.replace(m[0], "").trim();
  }
  t = t.replace(/[\s\-–—|]+$/, "").trim();
  return { title: t || decode(raw).trim(), kind };
}

function parseFeed(xml) {
  const entries = [];
  for (const block of xml.split("<entry>").slice(1)) {
    const id = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const title = block.match(/<title>([^<]*)<\/title>/)?.[1];
    const published = block.match(/<published>([^<]+)<\/published>/)?.[1];
    if (id && title) entries.push({ id, ...cleanTitle(title), published: published ?? null });
  }
  return entries;
}

async function main() {
  const res = await fetch(FEED_URL);
  if (!res.ok) throw new Error(`YouTube feed returned ${res.status}`);
  const feed = parseFeed(await res.text());

  const current = JSON.parse(await readFile(DATA_FILE, "utf8"));
  const known = new Map(current.map((v) => [v.id, v]));
  // Videos listed in data/hidden.json never get added to the site.
  let hidden = new Set();
  try { hidden = new Set(JSON.parse(await readFile(HIDDEN_FILE, "utf8"))); } catch {}

  let added = 0;
  for (const v of feed) {
    if (hidden.has(v.id)) continue;
    if (!known.has(v.id)) {
      known.set(v.id, v);
      added++;
    } else if (!known.get(v.id).published && v.published) {
      known.get(v.id).published = v.published; // fill in dates for older entries
    }
  }

  // Newest first; entries without a date keep their order at the end.
  const list = [...known.values()];
  const dated = list.filter((v) => v.published).sort((a, b) => b.published.localeCompare(a.published));
  const undated = list.filter((v) => !v.published);
  const next = JSON.stringify([...dated, ...undated], null, 2) + "\n";

  if (next !== JSON.stringify(current, null, 2) + "\n") {
    await writeFile(DATA_FILE, next);
    console.log(`Updated videos.json (${added} new).`);
  } else {
    console.log("No new videos.");
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
