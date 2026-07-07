# 🫀 GI Learning Games

An interactive study site for the **Gastrointestinal (GI) system**. Every topic ("brick") is turned
into **four mini-games** so you can actively practice instead of passively re-reading:

| Game | What it drills |
|------|----------------|
| 🧲 **Drag & Drop (Sort)** | Categorize items into the correct bins (e.g. foregut / midgut / hindgut). |
| 🔗 **Matching** | Link each term to its definition. |
| 🎯 **Topic Challenge** | A game chosen to fit the topic — **Sequence** (order the steps), **True/False** rapid-fire, or **Flashcards**. |
| 📝 **Practice Quiz** | Multiple-choice questions with explanations. |

All content is generated from the source study PDFs and is for **educational practice only — not medical advice**.

## 🚀 Run it locally

It's a static site — no build step, no dependencies.

- **Quickest:** double-click `index.html` (works straight from `file://`).
- **Best:** serve it so everything behaves exactly like production:
  ```bash
  python -m http.server 8000
  # then open http://localhost:8000
  ```

## 🌐 Publish to GitHub Pages

1. Create a new empty repo on GitHub (e.g. `gi-learning-games`).
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "GI Learning Games"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source = Deploy from a branch**,
   pick **`main`** / **`/ (root)`**, Save. Your site appears at `https://<you>.github.io/<repo>/`
   within a minute. Every push to `main` re-publishes it.

   > Prefer a GitHub Actions build instead? A ready-made workflow is kept at
   > `.github/workflows/deploy-pages.yml` (untracked by default). To use it, grant your CLI the
   > `workflow` scope (`gh auth refresh -h github.com -s workflow`), remove `.github/workflows/`
   > from `.gitignore`, commit the file, and switch the Pages source to **GitHub Actions**.

> The source `*.pdf` files are excluded via `.gitignore` (they're large and only used to author the
> games). Delete that line in `.gitignore` if you want them committed too.

## 🗂 Project structure

```
index.html            # Library / hub — grid of all topics
topic.html            # Game player — loads one topic's 4 games
404.html
assets/
  css/styles.css      # Brick-Exchange-inspired dark + orange theme
  js/app.js           # Engine + all six game types (vanilla JS, no libraries)
data/
  index.js            # Topic list for the hub
  tab_<n>.js          # Per-topic game content (title, terms, categories, quiz, …)
.github/workflows/    # GitHub Pages deploy
```

## ✏️ Editing content

Each topic's questions, terms, categories and sequences live in `data/tab_<n>.js` as a single JSON
object assigned to `window.GI_TOPICS["tab_<n>"]`. Edit the strings there to fix or extend a game —
no code changes needed. The four games render automatically from whatever data is present.
