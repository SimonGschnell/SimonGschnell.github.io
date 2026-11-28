# Portfolio website

A static page built with plain HTML, CSS and JavaScript. There is no build step.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | All page content |
| `css/styles.css` | Layout, colours and type (dark theme only) |
| `js/main.js` | Project filter, post slideshow, copy-email button, active section in the side navigation, pointer light, contour-line background, footer year |
| `assets/` | Photos, favicon and the link-preview image |
| `assets/fonts/` | Self-hosted fonts: Bricolage Grotesque, Inter and JetBrains Mono (SIL Open Font License), so visitors' browsers never contact Google |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Editing

All text is in `index.html`. Each job, degree and project is its own block, so
add one by copying an existing block.

## Preview locally

Open `index.html` in a browser.

## Publish on GitHub Pages

1. Create a public repository on GitHub. Name it `SimonGschnell.github.io` to get the
   address `https://simongschnell.github.io/`. Any other name gives
   `https://simongschnell.github.io/<repository>/`.
2. In this folder, run:

   ```sh
   git init -b main
   git add .
   git commit -m "Add portfolio site"
   git remote add origin https://github.com/SimonGschnell/<repository>.git
   git push -u origin main
   ```

3. In the repository, open **Settings → Pages**. Under **Build and deployment**,
   choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

The site appears after a minute or two. Later pushes to `main` update it.
