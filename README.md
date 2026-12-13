# estebantobon.dev

Personal site. Plain static HTML, CSS and JS, no build step. Deploys as-is on Vercel (`vercel.json` enables clean URLs).

| Page | File |
|---|---|
| Index: scroll-driven particle hero, featured Motion Studio, web projects | `index.html` |
| Play: film, live 3D, motion, the Drive-fed image lab, internal work, research explainers | `play.html` |
| Anatomy case study, with effort and before/after sliders | `anatomy.html` (shares `case.css` and `case.js`) |
| Motion Studio case study, with a live rendering demo | `motion-studio.html`, `assets/css/case.css`, `assets/js/case.js` |
| Me: photo, experience, toolkit, resume, links | `me.html` |

## Design system
- Type: Helvetica Neue only
- Background `#0E0E0E`, text `#FFFFFF`, secondary `#A1A1A8`
- Gradient: baby blue `#A8DCFF` → blue `#3D6BFF` → purple `#8E5CF7` → pink `#F472B6`
- Fixed pill nav, fade-in + parallax on every page, film grain, gradient "thread" dot
- Respects `prefers-reduced-motion`; keyboard and screen-reader friendly

## Hero
`assets/js/hero.js` is a canvas port of the `ParticleForm` template from [motion-studio](https://github.com/estebantobon/motion-studio): seeded particles assemble into a sphere, then morph ring → helix → "ET" as you scroll, with spring physics and pointer repulsion.

## Image lab
Pictures saved to the Google Drive folder "Website Image Lab" appear on Play within a few minutes, newest first. `api/lab.js` reads the folder, which is shared by link. Delete a picture from the folder to take it down. A normal file name becomes the caption; names made up by a tool are hidden. The section hides itself while the folder is empty.

Optional settings in Vercel: `LAB_FOLDER_ID` to use another folder, `GOOGLE_API_KEY` to use the official Drive API.

## Video
Play loads small muted loops (`*-loop.mp4`) as they come into view, and the full films only when someone presses Watch.

## Local preview
```sh
python3 -m http.server 8000
```
