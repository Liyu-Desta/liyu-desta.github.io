# Liyu Desta: portfolio

My portfolio website. Plain HTML, CSS and JavaScript, with no build step.

The tilet bands are woven by code from names: every diamond is one letter (`tilet.js`).

## How to change it

| I want to change | Where |
|---|---|
| Any text or link | `index.html`. Each part starts with a comment such as `BIG PROJECTS` or `CONTACT` |
| My CV | Replace `Liyu-Desta-CV.pdf` with a new PDF that has the **same name**. Use the CV without any phone number (`Liyu_Desta_CV_website`), because everyone can open it |
| A picture | Put it in `images/`, then change the file name in `index.html` |
| A certificate | Put the picture in `certificates/`, then copy one `<li>` in the `CERTIFICATES` part |
| The name in a woven band | `data-weave="..."` in `index.html`. The first band: `MY_NAME` in `main.js` |
| Thread colours | `PALETTES` at the top of `tilet.js` |
| Page colours | The list at the top of `style.css` |
| The chat | The `CHAT` part at the end of `index.html`: its questions and its rules. It reads its facts from the page, so new text needs no extra work (`chat.js`) |

**Add a small project:** copy one whole `<li> ... </li>` in the `SMALL LIST` part, paste it below, and change the link and the words.

**Add a big project:** copy one whole `<article class="panel ..."> ... </article>`, paste it below, and change the words, links and picture. The colours are `panel--indigo`, `panel--wine` and `panel--green`. Give its band a name with `data-weave`.

**Edit on GitHub without any program:** open the file, press the pencil, change it, then press "Commit changes". The website updates after a minute or two.

**See it on my computer:** in this folder run `python -m http.server 8767`, then open http://localhost:8767. The bands stay empty if you open the file directly.
