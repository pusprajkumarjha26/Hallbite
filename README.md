# HallBite — SNVH Mess App (Basic Version)

A simple HTML, CSS, and JavaScript web app for SNVH Mess (IIT Kharagpur), built for the KodeinKGP tech task.

## What Works Right Now
- **Home:** Quick snapshot showing visible dish count, Sunday lunch items, and current poll leader.
- **Mess Menu:** Full 34-item weekly dataset displayed with dynamic `rowspan` grouping by day, live search across all columns (exact match for `veg`), and a top-bar **Veg Only** toggle that hides Non-Veg rows globally.
- **Food-O-Meter:** Starter 6-dish rating table where students can click 1-5 to update averages live in memory.
- **Community & Feedback:** Weekly mess poll (one vote per visit + simple percentage bar) and an anonymous feedback form that adds entries to the board.
- **Admin Page (`admin.html`):** Demo login form (`admin@snvh.kgp` / `hallbite123`, client-side only), basic counts, current menu/feedback tables, and an in-memory Add Dish form.

## Still Incomplete (To Build Next)
- Saving data with `localStorage` so ratings, votes, feedback, and admin edits persist after refresh and sync between `index.html` and `admin.html`.
- Escaping user-submitted feedback text safely (`textContent` / DOM creation instead of `innerHTML`).
- NutriTrack daily calorie/protein tracker, rating all 34 dishes, Edit/Delete dish buttons, feedback status updates, and creating new polls.
- Bonus features (dark/light toggle, favourites, meal countdown, Mess Wrapped, PDF/CSV export).

## Note on AI Use
The 34-item sample nutrition dataset and CSS/cleanup suggestions were drafted with AI assistance; the app structure intentionally sticks to basic HTML, CSS, and plain JS loops/DOM manipulation.
