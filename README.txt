NEXORA NEWS — SHIMUL V2

IMPORTANT: This is a complete source package, not an already deployed website.
To publish: extract every ZIP file into the ROOT of your GitHub repository (not inside a subfolder). Commit the files.

Then:
1. GitHub repository > Actions > enable workflows if prompted.
2. Open Actions > Update NEXORA news > Run workflow > Run workflow.
3. Wait for it to finish. It fetches Google News RSS and writes news.json.
4. GitHub Pages must deploy from the repository root/main branch (or your existing Pages workflow).

The scheduled GitHub Action refreshes news every 30 minutes. It needs GitHub Actions enabled and repository contents write permission.
This package does NOT include push notifications while the app is closed, nor AI-generated Bangla summaries. Scholarship details/deadlines must be checked on official provider websites.
