# Swimmy Science

Swimmy Science is a marine biology study app for Semester 1. It runs in any modern browser. It has no build step, no server, and no account.

Live site: <https://www.swimmyscience.com>

## What it does

- **Labs (4):** Reef Lab, Wave Lab, Tide Lab, and Dive Lab.
- **Tools (7):** Microscope, Pangea, Voyage Map, Root Words, Sorter, Glossary, and Lab Practical.
- **Final Check:** a 122-question bank. Short mixed checks take at least one question from every tab. It also has practice rounds, weak-line practice, flashcards (weak and all cards), a "My mistakes" log, and answer explanations.
- **Study Map:** 28 study-guide lines. Each line is New, Needs work, or Strong. Each line links to the tab that teaches it.
- **Study sheet:** a printable page with the key ideas.
- **Data export and import:** download all progress as a JSON file, or load it in another browser.

## Saving progress

Progress is stored in the browser with `localStorage`, under keys that start with `swimmyScience.v1.`. Each browser on each device has its own copy. The app does not sync between devices. To move progress, use **Export data** and **Import data** in the header.

## Run it locally

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Deployment

The site is hosted on Vercel at <https://www.swimmyscience.com>. The Vercel project is named `swimmyscience`.

Every push to the `main` branch deploys to production automatically. The local repository pushes `main` to two GitHub repos:

- `crosbyethan10-ctrl/Swimmy-Science` (public) — connected to the Vercel project and triggers the deploy.
- `crosbyethan10-ctrl/swimmyscience` (private) — a backup copy of the code.

To publish a change:

```bash
git add -A
git commit -m "Short note about the change"
git push
```

Vercel starts a new production deploy as soon as the push arrives. It usually finishes in under a minute.

All file paths are relative, so the app also works from a local folder or any static host. The only resource from the internet is Google Fonts. If the fonts cannot load, the browser uses system fonts.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Main page: tabs, labs, and tools |
| `styles.css` | Shared styles |
| `shared.js` | Tabs, storage, Study Map, data export and import |
| `graphs.js` | Shared graph drawing code |
| `study-sheet.html` | Printable study sheet |
| `labs/` | Reef, Wave, Tide, and Dive labs (model, scene, and page code) |
| `tools/` | Microscope, Pangea, Voyage Map, Root Words, Sorter, Glossary, Lab Practical, and Final Check |
| `data/study-guide.js` | Study Map lines and study sheet content |
| `data/finalcheck-wrong.js` | Wrong-answer explanations for Final Check |
| `.nojekyll` | Old GitHub Pages marker; harmless on Vercel |

## Notes

- The app sends no data to a server. It has no analytics.
- Export files use the app id `swimmy-science`.
- The study sheet opens from the header, the Study Map, the Glossary, and Final Check.
