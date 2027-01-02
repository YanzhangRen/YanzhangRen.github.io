# Yanzhang Ren's homepage

Source of **<https://yanzhangren.github.io/>**, in English and Japanese. Plain HTML, CSS and one small script, with no build step.

## Pages

| English | Japanese | Content |
|---|---|---|
| [`index.html`](https://yanzhangren.github.io/) | [`ja.html`](https://yanzhangren.github.io/ja.html) | Map of fields, projects and places, about, VeroDepth depth viewer, experience, education, selected work, awards |
| [`publications.html`](https://yanzhangren.github.io/publications.html) | [`publications-ja.html`](https://yanzhangren.github.io/publications-ja.html) | One preprint, three journal papers and one patent |
| [`projects.html`](https://yanzhangren.github.io/projects.html) | [`projects-ja.html`](https://yanzhangren.github.io/projects-ja.html) | Work at Siemens, Intel and Bayer, and research projects |
| [`Yanzhang-Ren-CV.pdf`](https://yanzhangren.github.io/Yanzhang-Ren-CV.pdf) | [`Yanzhang-Ren-CV-ja.pdf`](https://yanzhangren.github.io/Yanzhang-Ren-CV-ja.pdf) | CV, three pages |

`404.html` is the error page, in English only.

## Files

```
assets/
  site.css      all styles; colours and spacing are at the top
  hero.js       the map at the top of the homepage: draws the lines and lights what belongs together
  type.js       the name on the homepage in variable type, where each letter reacts to the pointer
  viewer.js     depth viewer on the homepage
  depth/        three street scenes: photo, radar points and VeroDepth's predicted distances
  figures/      nine simplified drawings (SVG) and two images from the VeroDepth paper
  bib/          BibTeX for the four papers
  logos/        marks of the universities and companies in Experience and Education
  fonts/        Mona Sans (variable), Zen Kaku Gothic New (only the characters used in Japanese headings), licences
  images/       favicon, link preview image
robots.txt, sitemap.xml   for search engines
.nojekyll                 serve the files as they are
```

## Editing

- **Preview:** run `python3 -m http.server 8480` here, then open <http://localhost:8480>.
- **Languages:** each English page and its Japanese page say the same thing, so change both. The language button opens the same page in the other language.
- **Shared parts:** the top bar and the contact footer are repeated in all seven HTML files.
- **Look:** white ground, ink text, one blue, thin lines. The map in the hero is the only thing that moves by itself. The names and links in it are plain HTML in `index.html` and `ja.html`. Everything stays readable without JavaScript and with reduced motion.
- **Width:** the text fills the window at every size and zoom level. There is no maximum width.
- **Publish:** push `main`; GitHub Pages updates the site within a few minutes.

## Credits

Street photos and radar: [ZJU-4DRadarCam](https://github.com/MMOCKING/RadarCam-Depth), with faces and plates blurred. Fonts: Mona Sans and Zen Kaku Gothic New (SIL OFL). Icons: Simple Icons (CC0) and Lucide (ISC). The tab icon is the GitHub mark, a trademark of GitHub, Inc. Logos of Keio University, Taiyuan University of Technology, Siemens, Intel and Bayer come from Wikimedia projects and are trademarks of their owners; they only identify where I studied and worked.
