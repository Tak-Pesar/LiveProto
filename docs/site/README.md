# LiveProto Docs Website

The generator of [docs.liveproto.dev](https://docs.liveproto.dev) , it reads the markdown files of the `docs` folder and builds a static website in `docs/dist`

## Run it

```bash
cd docs
npm install
npm run dev
```

`npm run dev` builds , serves on `http://localhost:4173` and builds again when a file changes , `npm run build` only builds

## Write documents

- Every `.md` file of `docs/en` , `docs/fa` , `docs/zh` and `docs/ru` becomes a page , `docs/en/database.md` is served on `/en/database/` and a file in a sub folder like `docs/en/guides/first.md` on `/en/guides/first/`
- `README.md` of a language is the `Overview` page , `CHANGELOG.md` is shared by all languages
- The sidebar is read from `_sidebar.md` of the language , a page that is not listed there is added to the `More` group by itself
- A page that only exists in English is also built for the other languages with their own interface and a notice , as soon as `docs/<language>/<name>.md` exists it is used instead
- The language and the direction are detected from the folder and the text , a front matter can set them and a few other things

```markdown
---
title: Custom title
description: Custom description
lang: fa
dir: rtl
---
```

The syntax of the old Docsify website keeps working : `?>` and `!>` notes , `> [!NOTE]` and `> [!TIP]` alerts , task lists , `:emoji:` codes , `mermaid` diagrams , `':include :type=code'` links , links like `en/handlers.md#NewMessage` and raw HTML inside markdown

## Settings

| File | What it does |
| :--- | :--- |
| `site/config.js` | Name , links , languages , header tabs , page icons and search suggestions |
| `site/locales/*.js` | Texts of the interface and the landing page for each language |
| `site/samples/*.php` | Code samples of the landing page |
| `site/theme/*.css` | Styles , the colors , sizes and radii of both themes are in `tokens.css` , the hover , press , focus and ripple rules are in `interact.css` |
| `site/client/*.js` | Scripts of the browser ( theme , sidebar , search , copy ... ) |
| `site/lib/*.js` | Markdown renderer , page discovery and HTML templates |

The version in the header is read from Packagist while building , `version` of `site/config.js` is used when Packagist can not be reached

## Deploy on Vercel

Import the repository on [vercel.com](https://vercel.com/new) and deploy , the `vercel.json` in the root of the repository already sets the install command , the build command and the output folder , then add the `docs.liveproto.dev` domain to the project

A new deployment is skipped when a commit does not touch `docs` , `examples` or `vercel.json`
