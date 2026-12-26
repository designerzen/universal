# The Octave Wave

An interactive reading of Walter Russell's cosmology. His diagrams are redrawn in 3D, and each one is tied to the book and page it came from.

## Run it

```sh
npm install
npm run dev      # development server
npm run build    # static site in dist/
npm run preview  # serve the built site
```

The build uses relative paths, so `dist/` can be hosted in any folder. It needs a web server; opening `index.html` from disk will not work.

Every push to `main` builds the site and publishes it to GitHub Pages at <https://designerzen.github.io/universal/>, through `.github/workflows/deploy.yml`.

## How it is organised

The page follows Russell's own octave formula, `0 1+ 2+ 3+ 4 3− 2− 1− 0`. Each of the nine positions is a movement, coloured with its place in his spectrum.

Below the nine movements is the plate room, a deduplicated gallery of 151 unique plates covering 183 book appearances across five books (*The Universal One*, *The Russell Genero-Radiative Concept*, *The Secret of Light*, *A New Concept of the Universe*, and *Atomic Suicide?*). Cross-book reprints and multi-cited exhibits are merged onto one canonical card listing all of their book appearances. Twenty main exhibits have one card each, and the other 131 open in the 3D plate viewer. Every plate has its own address, such as `#plate-u1-15` or `#plate-sl-1-3`.

| Path | What it holds |
| --- | --- |
| `src/data/movements.js` | The nine movements and 21 exhibits: text, controls, citations and the note on modern physics |
| `src/data/elements.js` | His periodic chart, with modern notes |
| `src/data/laws.js` | 46 of his numbered laws, paraphrased |
| `src/data/plates.js` | The index of plates and figures: page, exhibit, and the file that draws each one |
| `src/data/library.js` | The books |
| `src/scenes/` | The 3D scenes, listed in `index.js` |
| `src/plates/` | The drawings of the plate room, a dozen files loaded on demand |
| `src/plates/kit.js` | Drawing kit for plates: lettering, hatching, arrows, coils, cones, dust, nebulae |
| `src/stage.js` | Shared renderer and drawing helpers |
| `src/lettering.js` | Keeps labels readable and clear of each other on small screens |
| `src/ui/` | Page components |

To add an exhibit, write a scene, register it in `src/scenes/index.js`, then describe it in `src/data/movements.js`.

To add a plate, list it in `src/data/plates.js` with `'r'` as its last value, add its id to a file name in `ROOM`, and define it in that file of `src/plates/`:

```js
'sl-16': {
  camera: [2, 1, 9],            // optional, as are target, fov, look ('paper' or 'board') and controls
  note: 'What the plate argues.',
  build (S) { /* draw */ return { set (key, value) {}, update (t, dt) {} } }
}
```

A plate with several figures has `figs: [{ v: '12', t: 'Fig. 12', note, camera, build }]` in place of `build`.

## Page references

- **The Universal One**: page of the Internet Archive scan.
- **The Secret of Light**: page number in the footer.
- **A New Concept of the Universe** and **Atomic Suicide?**: printed page.

A run of figures gives the page of the first.

Some figure numbers are not in the copies used: Figs. 46–49 of The Secret of Light, Fig. 128 of A New Concept of the Universe, and Figs. 82–83 of Atomic Suicide?

## Sources and limits

The drawings are new and the text is paraphrased. No scans are included. Long passages lettered on the original plates are left out of the drawings, and the smallest lettering is shortened. Photographs of planets and nebulae are redrawn as models made of particles and solids.

Russell's cosmology is not accepted physics. Every exhibit says where the two part company.
