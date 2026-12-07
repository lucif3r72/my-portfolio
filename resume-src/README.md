# Resume builder

Produces the PDF, Word and plain-text resume served from `public/resume/`.
Not part of the website build, and not published on the site.

1. Edit the text in `content.js`.
2. From this folder:

   ```bash
   npm install      # first time only
   npm run build    # writes into ../public/resume
   ```

3. Open the PDF and check it (it should stay at 2 pages), then commit and push.

To preview without replacing the live files: `node build.js preview`.
Needs Chrome or Edge installed (or set `CHROME_PATH`).
