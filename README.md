# GPLUM-GPU website

Source of <https://gplum-gpuadmin.github.io/>, the website of
[GPLUM-GPU](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU).
The site is built with [MkDocs](https://www.mkdocs.org/) and the Material theme.
Every push to `main` rebuilds and publishes it through GitHub Actions
(`.github/workflows/deploy.yml`); the built HTML is not kept in this repository.

## Where things are

| Path | Contents |
|---|---|
| `docs/index.md`, `quickstart.md`, `gallery.md`, `publications.md`, `contact.md` | the five pages, in English |
| `docs/*.ja.md` | the same pages in Japanese |
| `docs/assets/logos`, `videos`, `posters` | logos, animations and their still images |
| `docs/stylesheets/extra.css` | colours and layout (white, black and the plum colour of the logo) |
| `docs/javascripts/video-modal.js` | the pop-up that plays an animation |
| `mkdocs.yml` | site settings: tabs, languages, theme |
| `tools/check_media.py` | checks that every image and video used in the pages exists |

When you change a page, change both the English file and the `.ja.md` file.

## Preview on your own computer

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs serve
```

Then open <http://127.0.0.1:8000/>. The page reloads when a file is saved.

Before pushing, check that the site builds without warnings:

```bash
.venv/bin/mkdocs build --strict
.venv/bin/python tools/check_media.py site
```

## Add an animation

1. Put the video in `docs/assets/videos/`. Convert it so that it can start
   playing before it is fully downloaded (this does not re-encode the video):
   `ffmpeg -i in.mp4 -c copy -movflags +faststart docs/assets/videos/name.mp4`.
   Keep each file below 100 MB, the limit of GitHub.
2. Put a still image with the same name in `docs/assets/posters/` (`name.jpg`).
3. Copy one `<figure class="animation">` block in `docs/gallery.md` and
   `docs/gallery.ja.md` and change the file names and the text.

## Add a paper

Add an item to the list in `docs/publications.md` and `docs/publications.ja.md`.
