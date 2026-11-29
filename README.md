# Voyager Archive — Personal Developer Portfolio

A personal portfolio for **Nur Mukti Budiman** (PPLG), themed as a message from Earth and inspired by the Voyager Golden Record.
It is a normal scrolling portfolio. The Golden Record only shapes the look, the loading screen and a few diagrams.

## Features
Dark (deep space) and Light (warm ivory archive) themes · Indonesian / English · Golden Record loading screen · persistent Voyager background that slowly recedes as you scroll · separate portrait card with aura, orbital rings and particles · automatic image-reconstruction animation (About) · animated stats · skill meters · project search + category filter + mission-report details · timeline · education and certificate viewer · mailto contact form · CV download · back to top · responsive nav · `prefers-reduced-motion` respected · lighter animation on phones.

## Tech
HTML5, CSS3, vanilla JavaScript, Google Fonts (Cormorant Garamond, Hanken Grotesk, JetBrains Mono), Lucide Icons (CDN). No framework, no backend.

## Structure
```
portfolio/
├── index.html        page structure
├── css/style.css     themes, layout, animation
├── js/config.js      ← EDIT YOUR CONTENT HERE
├── js/script.js      behavior (rarely needs edits)
├── assets/images/    profile.jpg, projects/, certificates/
├── assets/documents/ CV-Nur-Mukti-Budiman.pdf (placeholder)
├── README.md
└── .nojekyll
```

## Edit your content (VS Code)
Open `js/config.js`. Two-language text is `["Indonesia", "English"]`.
- **Name, email, GitHub, LinkedIn, school, period:** `owner`
- **Photo:** replace `assets/images/profile.jpg` (portrait, ~3:4) or change `owner.photo`
- **CV:** replace the PDF in `assets/documents/`
- **Skills:** `skills` (levels are placeholders, keep them honest)
- **Projects:** `projects`. Put images in `assets/images/projects/`; use `"#"` for links you don't have yet.
  Add a **game project** by copying a block and setting `cat: "game"`. Remove `demo: true` for real projects.
- **Project details:** add `details: { background: [...], objectives: [...] }` to a project (fields in `detailFields`)
- **Experience, certificates, awards, trainings:** `timeline`, `certificates`, `awards`, `trainings`
- **Interface text:** `ui`

Everything marked PLACEHOLDER or `20XX` is an example. Replace it, don't invent achievements.

## Golden Record diagrams used
- **Record + stylus playback:** loading screen
- **Image decoding (scan lines):** portrait reconstruction in About
- **Hydrogen transition (time/length unit):** About
- **Pulsar map (location of the Sun):** Contact, as the signal's origin

## Deploy on GitHub Pages
1. Create a repository and upload the **contents** of this folder (`index.html` at the root).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. Open `https://<username>.github.io/<repository>/` after a minute.

All paths are relative. Preview locally with the VS Code *Live Server* extension (opening `index.html` directly also works).
