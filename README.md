# KINKIN — Art Portfolio

A gold-and-white art portfolio for **KINKIN**, a visual artist working across
**Traditional**, **Digital** and **Animation**.

This repository contains a **static export** of the portfolio in [`docs/`](docs/),
ready to publish with **GitHub Pages**. The original PHP/MySQL app (with the
private admin studio) stays on the artist's own computer and is intentionally
**not** committed here.

---

## What is in this repository

```text
.
├── docs/          Generated static site (this is what GitHub Pages serves)
│   ├── index.html
│   ├── assets/    CSS, JavaScript and image icons
│   └── uploads/   Artwork previews, artist photo and asset creations
├── README.md      This file
└── .gitignore     Keeps the private PHP app and uploads out of git
```

Only `docs/`, `README.md` and `.gitignore` are tracked. The admin panel,
database files, PHP source, passwords and original upload folder are ignored.

## Pages and features

The site is a single responsive page with anchor navigation:

- **Board** — featured work, category filters (Traditional / Digital /
  Animations), accessible lightbox with keyboard support, and a “Load more”
  control.
- **Assets** — a compact grid of 48 asset creations with the same lightbox.
- **Artist** — portrait, bio and discipline chips.
- **Contact** — email and social links.
- **Likes** — the heart button is stored in the visitor's browser only. There
  is no server call and no database on GitHub Pages, so likes are private to
  each visitor.

Artwork thumbnails are greyscale until hover/focus, the layout is mobile-safe,
and reduced-motion preferences are respected.

## Publishing with GitHub Pages (beginner steps)

1. If you do not have Git yet, install **Git for Windows** from
   <https://git-scm.com/download/win>, then close and reopen your terminal.
   (This PC does not currently have `git` on the PATH.)
2. Create a new **empty** repository on GitHub (for example `kinkin-portfolio`).
3. In this project folder, open a terminal and run:

   ```bash
   git init
   git add .gitignore README.md docs
   git commit -m "Publish static portfolio"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```

   Replace `YOUR-USERNAME` and `YOUR-REPO` with your own values.

4. On GitHub, open the repository → **Settings** → **Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Set **Branch** to `main` and the folder to `/docs`, then click **Save**.
7. Wait a minute or two. Your site will appear at:

   ```text
   https://YOUR-USERNAME.github.io/YOUR-REPO/
   ```

## Updating the portfolio

1. Add or edit artworks in the local admin studio (XAMPP).
2. Run `export.php` locally (for example
   <http://localhost/bona_portfolio/export.php>). It rebuilds `docs/` from the
   current database and copies only the public files that are actually used.
3. Review `docs/` locally.
4. Commit and push again:

   ```bash
   git add docs
   git commit -m "Update portfolio"
   git push
   ```

GitHub Pages will redeploy automatically.

## Notes

- No PHP, MySQL, admin login or database credentials are included in `docs/`.
  GitHub Pages serves static files only.
- The contact form is replaced by `mailto:` and social links.
- Files larger than 100 MB are rejected by GitHub. The export script checks for
  this and reports any oversized file before you publish.

---

© KINKIN. All artwork and imagery belong to the artist.
