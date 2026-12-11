# Maximilian Moyzes · The architecture of curiosity

## Open the portfolio

Open `dist/index.html` in a browser. The production site includes the homepage, six case studies and a standalone admissions review. Local files support offline reading, models and recordings. External evidence links require a connection.

## Build and develop

Use Node.js 18 or later. There are no runtime packages to install. In this folder, run:

```sh
node build.cjs
```

Open `dist/index.html` after rebuilding. To preview over HTTP with Python installed, run:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local preview](http://localhost:8000/). The same site works under a repository subdirectory. Every local page and asset uses a relative URL.

## Update content

| File | Contents |
| --- | --- |
| `src/content/profile.json` | Identity, school, introduction, standard award rows, pursuits, aspirations, independent studies and evidence URLs. |
| `src/content/portfolio.json` | Workshop facts, engineering case studies, system layers, media captions and source IDs. |
| `SOURCE-INVENTORY.md` | Origin of biographical and technical claims, media handling, and outstanding evidence. |
| `src/media/` | Browser-ready, approved source assets. The build also generates the trefoil and mathematical plot illustrations. |
| `src/scenes/` | 3D geometry and browser model calculations shared with the static illustration build. |
| `src/app.js`, `src/exhibition.js` | Navigation, mathematical controls, drawing, scroll effects, gallery and achievement interactions. |
| `src/style.css` | Layout, colour, typography, responsive rules, animation and print styles. |
| `build.cjs` | Semantic page templates, chapter composition and production output. |

To update a result, change its year, title, category and result in the `awards` array. Rebuild to regenerate the academic list, exhibition and Quick Review together. Update the home highlight if your two featured results change.

For an independent project, duplicate a `studies` entry. Give it a unique URL-safe `id`, an approved preview filename, alt text, authorship, methods, limitations and a verified source link. The three existing models have dedicated interactive controls. Other IDs use the supplied static preview. For a workshop, duplicate a `projects` entry and set its `role`, team credit, layers and media. Record the new source in the inventory. A media tuple contains its type, filename, caption and optional video poster. Supported types include image, video, animation and document. Use PDF for document previews.

Place approved résumé files in `src/media/` and set `cv` to a relative path such as `media/resume.pdf`. Set `contact` to an approved public contact method. These fields appear in Quick Review when populated. After changing content, regenerate the standalone PDF through the review’s Print action. Open the hosted review when printing a distribution copy so case-study links resolve to public pages.

## Optional particle portrait

The active mathematical sculpture works without a photograph. To use an approved real portrait, install Pillow in your Python environment and run:

```sh
python tools/prepare_portrait.py path/to/approved-photo.jpg --alt "Description of the approved portrait"
node build.cjs
```

The utility resizes the original, strips metadata, samples colours into points and updates the portrait setting. The portrait assembles from scattered points and responds to pointer movement and scroll. The original composition remains visible in reduced-motion mode. To return to the trefoil, remove the `portrait` field from `profile.json` and deploy a fresh build directory.

## Publish on GitHub Pages

1. Build from a fresh copy of the source. Use the contents of `dist/` as the publishing files, including the `media/` directory.
2. In a portfolio repository, place those files at the root of a dedicated publishing branch. The root should contain `index.html`.
3. Under **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select that branch and **/(root)**, then save.
4. Open the address GitHub provides. Check a direct case-study link, Quick Review, the two workshop videos and print preview.

Use only the production folder as the public site. The handoff package also contains development files and the private working inventory. [GitHub Pages publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Credits

Maximilian’s original portfolio and repositories provide the personal account and independent project evidence. The SUTD showcase identifies team work and the organiser’s replay. Codex assisted with editing, site design, implementation, browser illustrations and testing.

