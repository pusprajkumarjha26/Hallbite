// app.js — Student Portal navigation & Home Dashboard rendering
const appData = getData();

const tabButtons = document.querySelectorAll(".tab-btn");
const tabSections = document.querySelectorAll(".tab-section");
const jumpButtons = document.querySelectorAll(".jump-btn");

// Switch active tab and highlight nav button
function switchTab(targetTab) {
  tabSections.forEach((section) => {
    const isTarget = section.id === `tab-${targetTab}`;
    section.classList.toggle("hidden", !isTarget);
  });

  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === targetTab;
    btn.classList.toggle("border-orange-600", isActive);
    btn.classList.toggle("text-orange-600", isActive);
    btn.classList.toggle("border-transparent", !isActive);
  });
}

// Wire up top 4-tab navigation clicks
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// Wire up quick-access buttons inside the Home tab
jumpButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.jump));
});

// Populate Day 1 Home tab previews directly from localStorage
function renderHomeSummary() {
  const today = getTodayName();
  document.getElementById("home-today-label").textContent = `${today} at ${appData.hallName}`;

  document.getElementById("storage-status").textContent =
    `localStorage active: ${appData.menu.length} seeded dishes across 7 days, ${appData.polls.length} active poll, ${appData.feedback.length} feedback items.`;

  // 1. Today's Special
  const todaySpecial =
    appData.menu.find((item) => item.day === today && item.isSpecial) ||
    appData.menu.find((item) => item.day === today);

  if (todaySpecial) {
    document.getElementById("home-special").innerHTML = `
      <img src="${todaySpecial.image}" alt="${todaySpecial.name}" class="w-full h-28 object-cover rounded-lg mb-2" />
      <p class="font-bold text-slate-900">${todaySpecial.name}</p>
      <p class="text-xs text-slate-500">${todaySpecial.meal} &bull; ${todaySpecial.category}</p>
    `;
  }

  // 2. Highest Rated Dish of the Week
  const topDish = [...appData.menu].sort(
    (a, b) => getAverageRating(b.ratings) - getAverageRating(a.ratings)
  )[0];

  if (topDish) {
    const avg = getAverageRating(topDish.ratings);
    document.getElementById("home-top-dish").innerHTML = `
      <img src="${topDish.image}" alt="${topDish.name}" class="w-full h-28 object-cover rounded-lg mb-2" />
      <p class="font-bold text-slate-900">${topDish.name}</p>
      <p class="text-xs text-amber-600 font-semibold">&#9733; ${avg} / 5 (${topDish.day} ${topDish.meal})</p>
    `;
  }

  // 3. Active Mess Poll Preview
  const poll = appData.polls[0];
  if (poll) {
    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
    document.getElementById("home-poll").innerHTML = `
      <p class="font-semibold text-slate-900 text-sm">${poll.question}</p>
      <p class="text-xs text-slate-500 mt-1">${totalVotes} votes cast so far</p>
      <button type="button" onclick="switchTab('community')" class="mt-3 text-xs font-semibold text-indigo-600 hover:underline">
        Vote in Poll &rarr;
      </button>
    `;
  }
}

renderHomeSummary();
