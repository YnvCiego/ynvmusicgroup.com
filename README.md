# ynvmusicgroup.com

Website for YNV CIEGO / YNV Music Group. It checks YouTube every morning and adds new videos on its own.

## The plan

| Piece | Address | Runs on |
|-------|---------|---------|
| Music site (videos, listen, live, support) | ynvmusicgroup.com | GitHub Pages (free) |
| Apparel store (hoodie, sweatpants) | ynvapparel.com | Shopify + Printful |

The music site's Shop section will link to ynvapparel.com once the store is live.

## What's in here

- `index.html` — the site
- `data/videos.json` — the video list the site shows (the checker updates this)
- `data/hidden.json` — YouTube videos to keep off the site
- `scripts/update-videos.mjs` — checks the YouTube channel for new uploads
- `.github/workflows/update-videos.yml` — runs the checker every day around 7:17 AM Chicago time
- `CNAME` — tells GitHub to use ynvmusicgroup.com

## One-time setup: music site (ynvmusicgroup.com)

1. **Make the repo.** On GitHub (signed in as YnvCiego), create a public repo named `ynvmusicgroup.com` and upload every file in this folder, keeping the folders.
2. **Turn on the site.** Repo → Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save.
3. **Allow the daily check to save.** Repo → Settings → Actions → General → Workflow permissions → "Read and write permissions" → Save.
4. **Point the domain (GoDaddy).** ynvmusicgroup.com → DNS → remove any existing `A` record for `@` and any forwarding, then add:

   | Type  | Name | Value                    |
   |-------|------|--------------------------|
   | A     | @    | 185.199.108.153          |
   | A     | @    | 185.199.109.153          |
   | A     | @    | 185.199.110.153          |
   | A     | @    | 185.199.111.153          |
   | CNAME | www  | ynvciego.github.io       |

5. **Finish in GitHub.** Settings → Pages → Custom domain: `ynvmusicgroup.com` → Save. When the check passes, tick "Enforce HTTPS".
6. **Test the checker.** Repo → Actions → "Check YouTube for new videos" → Run workflow.

## One-time setup: store (ynvapparel.com)

1. Create the Shopify store and connect the Printful app.
2. In Shopify → Settings → Domains → **Connect existing domain** → `ynvapparel.com`.
3. In GoDaddy, add the records Shopify shows you. They are usually:

   | Type  | Name | Value                |
   |-------|------|----------------------|
   | A     | @    | 23.227.38.65         |
   | CNAME | www  | shops.myshopify.com  |

   Use whatever Shopify's screen shows if it differs.

## Updating by hand

- Change text, links or show dates in `index.html`.
- To add or reorder a video yourself, edit `data/videos.json`.
- To keep a YouTube video off the site for good, add its video ID to `data/hidden.json` (and delete it from `videos.json`).
