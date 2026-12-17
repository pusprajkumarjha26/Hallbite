# HallBite — SNVH Smart Mess Experience Platform

A beginner-friendly, responsive web-based mess management and food discovery platform for **SNVH Hall, IIT Kharagpur**, built with plain **HTML5**, **CSS3** (no Tailwind or external frameworks), and **Vanilla JavaScript** using `localStorage`.

## Features Included

### 1. Student Portal (`index.html`)
- **Home Tab:** Next meal & meal-time live countdown reminder, today's special meal, top-rated dishes, ongoing poll preview, quick-access buttons, and Wikipedia-style expandable (`<details>` / `<summary>`) tab descriptions.
- **Mess Menu Tab:** 7-day SNVH schedule across Breakfast, Lunch, Snacks, and Dinner with SVG food images, Vegetarian/Non-Vegetarian/Special/Dessert tags, Special highlights, Smart Menu Search across all 7 days (try searching `Pasta`), filters (Day, Meal, Food Type, Favourites), plus **Print / Save Menu as PDF** and **CSV Download**.
- **Food-O-Meter Tab:** Interactive 1–5 star rating submission, live averages, Highest-Rated Dish banner, Popular & Least-Rated visual bars, and **Mess Wrapped** weekly recap.
- **NutriTrack Tab:** Shows how much of your daily nutrition (Calories, Protein, Carbs, Fat, Fiber) can be attained by **every meal in a day** with adjustable daily targets and a full-day totals table. *(Nutrition values are approximate estimates per standard hostel serving.)*
- **Community & Feedback Tab:** **The Great Mess Poll** with single-vote-per-poll lock and live progress bars, plus the **Anonymous Feedback Corner** and structured status board (`Pending`, `Reviewed`, `Resolved`).
- **Bonus Theme Toggle:** Defaults to the **Dark Slate (`darkslategray` / `floralwhite` / `#faf2e4` / `orange`)** theme and toggles smoothly to **Light Cream Mode** (saved in `localStorage`).

### 2. Mess Admin Dashboard (`admin.html`)
- **Demo Admin Login Gate:** Email `admin@snvh.kgp` / Password `hallbite123` *(client-side demo gate only; not production authentication)*.
- **Dashboard Statistics:** Total dishes, average rating, total/pending/reviewed/resolved feedback counts, poll participation, and most popular dish.
- **Menu Management (CRUD):** Add, edit, delete dishes, customize nutrition values, attach custom image URLs or preset illustrations, and toggle **Special** / **Today's Highlight**.
- **Feedback Management:** Update status (`Pending`, `Reviewed`, `Resolved`), delete entries, and view category & status trends.
- **Poll Management:** Edit active poll question/options, add/remove options, reset votes, view archived poll history, and launch a brand new poll (unlocks fresh voting for students).

## Files in This Repository
- `index.html` — Student Portal
- `admin.html` — Mess Admin Dashboard
- `style.css` — Shared plain CSS stylesheet (zero external dependencies)
- `storage.js` — Shared SNVH 32-item weekly menu data store and `localStorage` helpers
- `app.js` — Student Portal JavaScript logic
- `admin.js` — Admin Dashboard JavaScript logic

## How to Run Locally or Deploy
1. **Locally:** Double-click `index.html` in any web browser. Everything runs offline with zero setup.
2. **GitHub + Vercel / Netlify:** Upload all files in this folder to a GitHub repository, connect it to **Vercel** or **Netlify** (no build command needed — leave output directory as root), and deploy.
