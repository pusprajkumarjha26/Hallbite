# HallBite — SNVH Mess Web App

A simple HTML, CSS, and JavaScript web app for SNVH Mess (IIT Kharagpur), built for the KodeinKGP tech task.

**Live Demo:** [https://hallbite.vercel.app/index.html](https://hallbite.vercel.app/index.html)

## Files
- `index.html` — Student portal
- `admin.html` — Demo admin dashboard
- `style.css` — Shared stylesheet
- `storage.js` — 34-item weekly menu dataset plus starter ratings, poll, feedback, and demo admin credentials
- `app.js` — Student portal DOM logic
- `admin.js` — Admin dashboard DOM logic

## What Works Right Now
- **Home:** Quick snapshot showing visible dish count, Sunday lunch items, and current poll leader.
- **Mess Menu:** Full 34-item weekly dataset displayed with dynamic `rowspan` grouping by day, live search across all columns (exact match for `veg`), and a top-bar **Veg Only** toggle that hides Non-Veg rows across the student portal (`index.html`).
- **Food-O-Meter:** Starter 6-dish rating table where students can click 1–5 to update averages live in memory and highlight the highest-rated dish.
- **Community & Feedback:** Weekly mess poll (one vote per page load + simple percentage bar) and an anonymous feedback form that adds entries to the board.
- **Admin Page (`admin.html`):** Demo login form (`admin@snvh.kgp` / `hallbite123`, client-side only), basic counts, current menu/feedback tables, and an in-memory Add Dish form.

## Still Incomplete (To Build Next)
- Saving data with `localStorage` so ratings, votes, feedback, and admin edits persist after refresh and sync between `index.html` and `admin.html`.
- Grouping newly added admin dishes into their matching day's `rowspan` cell (currently appended at the end of the table).
- Escaping user-submitted feedback text safely (`textContent` / DOM creation instead of `innerHTML`).
- Finishing the `NutriTrack` placeholder tab, day/meal/type filters, least-rated dishes view, rating all 34 dishes, Edit/Delete dish buttons, feedback status updates, and creating/editing polls.
- Bonus features (dark/light toggle, favourites, meal countdown, Mess Wrapped, PDF/CSV export).

## How to Run Locally
Download the folder (keeping all filenames lowercase) and open `index.html` in a browser. No build step or backend server is required.

## Time Spent & Experience
- **Timeline:** Worked on this over the task week (December 16–20, 2026), starting with no prior web development experience.
- **How I Approached It:** I felt very intimidated by the task at first, and *Learning Web Design* by Jennifer Niederst Robbins was the one thing that initially put me at ease. Partway through, I realized that reading the book sequentially wouldn't leave enough time to finish, so I changed approach: I used AI to generate a working site as a reference, studied it to learn and build a simpler version around fundamentals I could follow, and kept returning to the book as a fallback whenever I needed clarity or reassurance.
- **Biggest Takeaway:** My biggest epiphany was realizing that so much of the web's frontend comes down to just three languages—HTML, CSS, and JavaScript. Seeing that in practice makes it feel like I can now look past the surface of everyday interfaces and understand how they are actually put together.
- - **Looking Back:** Even though I don't plan to specialize in or pursue frontend development, this short exposure was genuinely liberating and gave me a real feel for how the web works. There is still a lot more interesting ground to explore in it, but I'm glad for what I picked up and happy to move on now.
 


## Note on AI Use
AI was used to generate an initial working reference version of the site to learn from, draft the 34-item sample nutrition dataset, clean up the CSS, help structure parts of the HTML/JavaScript modules around basic loops, objects, forms, and DOM manipulation, and prepare this README.


