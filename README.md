# OSTEM — Physics Learning Lab

OSTEM is a small physics learning project. I wanted students to do more than read a formula and copy an answer. In the lab, they can change a value, write what they think will happen, run the experiment and reveal the calculated result only when they are ready.

## What's included

- Virtual experiments: projectile motion, Newton's second law, refraction, waves and a simple circuit.
- A prediction step before every experiment.
- A separate **See results** button.
- Reflection questions after the results are revealed.
- Short topic notes, EUEE practice, learning challenges and a lab notebook.
- Formula reference and a simple calculator.
- Responsive layout for phones and desktop screens.

## Python

The physics calculations and randomized question selection are in `main.py`. PyScript runs that Python in the browser. `app.js` connects the page controls to the Python functions and draws the experiment views. HTML describes the sections and CSS controls the appearance.

## Run locally

A service worker needs a local web server; opening `index.html` directly as a file is not enough. For example, if Python is installed on your computer, run this command inside the project folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy

Upload the project files and folders to the root of a GitHub repository, then import that repository into Vercel as a static site. No build command is needed.

## Offline note

The service worker caches the local OSTEM files after the first successful visit. The PyScript runtime is loaded from its official CDN, so the first load needs an internet connection. This project does **not** bundle the full Python runtime locally; therefore offline execution of Python after a fresh browser install is not guaranteed. For dependable offline use, the PyScript runtime and its WebAssembly files must also be downloaded and hosted locally, then added to the service-worker cache.

## Try the experiment-first flow

1. Open Virtual Lab and choose an experiment.
2. Read the question and write a prediction.
3. Change the values if you want.
4. Select **Run experiment**.
5. Inspect the simulation.
6. Select **See results** only when you are ready.
7. Answer the reflection question and save it to your lab notes.

## Project approach

I prefer keeping the calculations in small Python functions so I can read them, test them and improve them as I learn more physics. The goal is a useful learning tool, not a complicated interface.
