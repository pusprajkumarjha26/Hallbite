// =========================================================
// app.js — Student Portal JavaScript for HallBite
// Written with beginner-friendly DOM, event & localStorage code.
// =========================================================

// Track current UI selections
var selectedMenuDay = getTodayName();
var selectedNutriDay = getTodayName();
var pendingStarSelections = {}; // dishId -> selected 1..5 stars before submit

// Helper to show a temporary message box
function showMessage(elementId, text, isError) {
  var box = document.getElementById(elementId);
  if (!box) return;
  box.textContent = text;
  box.className = "msg-box show " + (isError ? "msg-error" : "msg-success");
}

// =========================================================
// 1. TAB NAVIGATION
// =========================================================
function switchTab(tabName) {
  var sections = document.querySelectorAll(".tab-section");
  for (var i = 0; i < sections.length; i++) {
    sections[i].classList.remove("active");
  }

  var buttons = document.querySelectorAll(".nav-btn");
  for (var j = 0; j < buttons.length; j++) {
    if (buttons[j].getAttribute("data-tab") === tabName) {
      buttons[j].classList.add("active");
    } else {
      buttons[j].classList.remove("active");
    }
  }

  var target = document.getElementById("tab-" + tabName);
  if (target) {
    target.classList.add("active");
  }

  // Refresh the active tab from latest localStorage data
  if (tabName === "home") renderHome();
  if (tabName === "menu") renderMenu();
  if (tabName === "ratings") renderRatings();
  if (tabName === "nutrition") renderNutrition();
  if (tabName === "community") renderCommunity();

  window.scrollTo(0, 0);
}

// =========================================================
// 2. HOME TAB (Next Meal + Time + Summary Cards)
// =========================================================
function getNextMealInfo() {
  var now = new Date();
  var currentDay = getTodayName();
  var currentMin = now.getHours() * 60 + now.getMinutes();

  for (var i = 0; i < MEAL_TIMINGS.length; i++) {
    var slot = MEAL_TIMINGS[i];
    // Currently being served
    if (currentMin >= slot.startMin && currentMin < slot.endMin) {
      return {
        status: "serving",
        day: currentDay,
        meal: slot.meal,
        timeLabel: slot.label,
        minutesDiff: slot.endMin - currentMin
      };
    }
    // Upcoming later today
    if (currentMin < slot.startMin) {
      return {
        status: "upcoming",
        day: currentDay,
        meal: slot.meal,
        timeLabel: slot.label,
        minutesDiff: slot.startMin - currentMin
      };
    }
  }

  // After Dinner -> Tomorrow's Breakfast
  var tomorrow = getNextDayName(currentDay);
  var firstSlot = MEAL_TIMINGS[0];
  var minsLeftToday = (24 * 60) - currentMin;
  return {
    status: "tomorrow",
    day: tomorrow,
    meal: firstSlot.meal,
    timeLabel: firstSlot.label,
    minutesDiff: minsLeftToday + firstSlot.startMin
  };
}

function formatDuration(totalMinutes) {
  var hrs = Math.floor(totalMinutes / 60);
  var mins = totalMinutes % 60;
  if (hrs === 0) return mins + " min";
  if (mins === 0) return hrs + " hr";
  return hrs + " hr " + mins + " min";
}

function renderNextMealBox(data) {
  var box = document.getElementById("next-meal-box");
  if (!box) return;

  var info = getNextMealInfo();
  var matchingDishes = data.menu.filter(function(item) {
    return item.day === info.day && item.meal === info.meal;
  });

  var headingText = "";
  var timingText = "";
  if (info.status === "serving") {
    headingText = "Serving Now: " + info.meal + " (" + info.day + ")";
    timingText = "Time: " + info.timeLabel + " &bull; Ends in " + formatDuration(info.minutesDiff);
  } else if (info.status === "upcoming") {
    headingText = "Next Meal: " + info.meal + " (" + info.day + ")";
    timingText = "Time: " + info.timeLabel + " &bull; Starts in " + formatDuration(info.minutesDiff);
  } else {
    headingText = "Next Meal: Tomorrow's " + info.meal + " (" + info.day + ")";
    timingText = "Time: " + info.timeLabel + " &bull; Starts in " + formatDuration(info.minutesDiff);
  }

  var dishNamesHtml = "";
  if (matchingDishes.length > 0) {
    var names = [];
    for (var i = 0; i < matchingDishes.length; i++) {
      names.push("<strong>" + escapeHtml(matchingDishes[i].name) + "</strong>");
    }
    dishNamesHtml = "<p class='countdown-dishes'>On the menu: " + names.join(" &bull; ") + "</p>";
  } else {
    dishNamesHtml = "<p class='countdown-dishes'>No dishes listed yet for this slot. Ask admin to update the menu.</p>";
  }

  var nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  box.innerHTML =
    "<h2>" + escapeHtml(headingText) + "</h2>" +
    "<p class='countdown-time'>" + timingText + "</p>" +
    dishNamesHtml +
    "<p class='small-note' style='margin-bottom:8px;'>Current clock: " + escapeHtml(nowStr) + " &bull; Standard SNVH mess timings</p>" +
    "<button type='button' class='btn-small' onclick=\"jumpToDay('" + escapeHtml(info.day) + "')\">See Full " + escapeHtml(info.day) + " Menu</button>";
}

function jumpToDay(dayName) {
  selectedMenuDay = dayName;
  var filterDayEl = document.getElementById("filter-day");
  if (filterDayEl) filterDayEl.value = "selected";
  switchTab("menu");
}

function renderHome() {
  var data = getData();
  var today = getTodayName();

  // Next Meal & Time Box
  renderNextMealBox(data);

  // Card 1: Today's Special Meal
  var specialCard = document.getElementById("home-special-card");
  var specialsToday = data.menu.filter(function(item) {
    return item.day === today && (item.isSpecial || item.isHighlight || item.category === "Special");
  });

  if (specialsToday.length > 0) {
    var sp = specialsToday[0];
    specialCard.innerHTML =
      "<h3 style='margin-top:0; color:orange;'>Today's Special Meal</h3>" +
      "<p><strong>" + escapeHtml(sp.name) + "</strong></p>" +
      "<p class='small-note'>" + escapeHtml(sp.day) + " &bull; " + escapeHtml(sp.meal) + " (" + escapeHtml(getMealTimeLabel(sp.meal)) + ")</p>" +
      "<p class='small-note'>" + escapeHtml(sp.desc) + "</p>" +
      "<span class='" + getCategoryBadgeClass(sp.category) + "'>" + escapeHtml(sp.category) + "</span>" +
      "<span class='badge badge-special'>Special</span>" +
      "<div style='margin-top:10px;'><button type='button' class='btn-small' onclick=\"jumpToDay('" + escapeHtml(today) + "')\">View Today's Menu</button></div>";
  } else {
    var nextSpecial = data.menu.find(function(item) {
      return item.isSpecial || item.isHighlight;
    });
    var noteHtml = nextSpecial
      ? "<p class='small-note'>No dish is marked Special for " + escapeHtml(today) + ". Next special highlight: <strong>" + escapeHtml(nextSpecial.name) + "</strong> (" + escapeHtml(nextSpecial.day) + " " + escapeHtml(nextSpecial.meal) + ").</p>"
      : "<p class='small-note'>Check today's full menu in the Mess Menu tab.</p>";
    specialCard.innerHTML =
      "<h3 style='margin-top:0; color:orange;'>Today's Special Meal</h3>" +
      noteHtml +
      "<button type='button' class='btn-small' onclick=\"jumpToDay('" + escapeHtml(today) + "')\">View Today's Menu</button>";
  }

  // Card 2: Top-Rated Dishes
  var sortedDishes = data.menu.slice().sort(function(a, b) {
    return getAverageRating(b) - getAverageRating(a);
  });
  var top3 = sortedDishes.slice(0, 3);
  var topListHtml = "<ul style='padding-left:18px; margin:8px 0; font-size:0.95rem;'>";
  for (var i = 0; i < top3.length; i++) {
    var avg = getAverageRating(top3[i]).toFixed(1);
    topListHtml += "<li><strong>" + escapeHtml(top3[i].name) + "</strong> &mdash; " + avg + "/5 (" + escapeHtml(top3[i].day) + ")</li>";
  }
  topListHtml += "</ul>";

  document.getElementById("home-top-rated-card").innerHTML =
    "<h3 style='margin-top:0; color:orange;'>Top-Rated Dishes</h3>" +
    topListHtml +
    "<button type='button' class='btn-small' onclick=\"switchTab('ratings')\">Open Food-O-Meter</button>";

  // Card 3: Ongoing Poll
  var poll = data.poll;
  var totalVotes = 0;
  var leader = null;
  for (var k = 0; k < poll.options.length; k++) {
    totalVotes += Number(poll.options[k].votes) || 0;
    if (!leader || poll.options[k].votes > leader.votes) {
      leader = poll.options[k];
    }
  }
  var leaderText = leader
    ? escapeHtml(leader.label) + " (" + leader.votes + " votes)"
    : "No options yet";

  document.getElementById("home-poll-card").innerHTML =
    "<h3 style='margin-top:0; color:orange;'>Ongoing Mess Poll</h3>" +
    "<p><strong>" + escapeHtml(poll.question) + "</strong></p>" +
    "<p class='small-note'>Total votes: " + totalVotes + "<br>Leading: " + leaderText + "</p>" +
    "<button type='button' class='btn-small' onclick=\"switchTab('community')\">Vote Now</button>";
}

// =========================================================
// 3. MESS MENU & SMART SEARCH (+ Favourites & Download)
// =========================================================
function buildDayBar(containerId, activeDay, onClickFnName) {
  var container = document.getElementById(containerId);
  if (!container) return;
  var today = getTodayName();
  var html = "";
  for (var i = 0; i < DAYS.length; i++) {
    var d = DAYS[i];
    var activeClass = (d === activeDay) ? " active" : "";
    var label = (d === today) ? d + " (Today)" : d;
    html += "<button type='button' class='day-btn" + activeClass + "' onclick=\"" + onClickFnName + "('" + d + "')\">" + label + "</button>";
  }
  container.innerHTML = html;
}

function selectMenuDay(dayName) {
  selectedMenuDay = dayName;
  document.getElementById("filter-day").value = "selected";
  renderMenu();
}

function toggleFavourite(dishId) {
  var data = getData();
  var idx = data.favourites.indexOf(dishId);
  if (idx === -1) {
    data.favourites.push(dishId);
  } else {
    data.favourites.splice(idx, 1);
  }
  saveData(data);
  renderMenu();
}

function buildDishCardHtml(dish, showDayAndMeal, favourites) {
  var avg = getAverageRating(dish);
  var avgLabel = dish.ratings && dish.ratings.length > 0
    ? avg.toFixed(1) + " / 5 (" + dish.ratings.length + ")"
    : "No ratings yet";

  var isSpecialCard = dish.isSpecial || dish.isHighlight || dish.category === "Special";
  var cardClass = isSpecialCard ? "dish-card special-border" : "dish-card";
  var imgUrl = getSafeImageUrl(dish.image, dish.name);
  var fallbackUrl = makeFoodImage(dish.name, "#3b5f5f", "plate");
  var isFav = favourites.indexOf(dish.id) !== -1;

  var badges = "<span class='" + getCategoryBadgeClass(dish.category) + "'>" + escapeHtml(dish.category) + "</span>";
  if (dish.isSpecial && dish.category !== "Special") {
    badges += "<span class='badge badge-special'>Special</span>";
  }
  if (dish.isHighlight) {
    badges += "<span class='badge badge-highlight'>Today's Highlight</span>";
  }

  var slotInfo = showDayAndMeal
    ? "<p class='dish-meta' style='color:orange; font-weight:bold;'>" + escapeHtml(dish.day) + " &bull; " + escapeHtml(dish.meal) + " (" + escapeHtml(getMealTimeLabel(dish.meal)) + ")</p>"
    : "";

  return (
    "<article class='" + cardClass + "'>" +
      "<div>" +
        "<img src='" + escapeHtml(imgUrl) + "' alt='" + escapeHtml(dish.name) + "' onerror=\"this.onerror=null; this.src='" + fallbackUrl + "';\">" +
        "<div>" + badges + "</div>" +
        "<h4>" + escapeHtml(dish.name) + "</h4>" +
        slotInfo +
        "<p class='dish-meta'>" + escapeHtml(dish.desc) + "</p>" +
        "<p class='dish-meta'><strong>Serving:</strong> " + escapeHtml(dish.serving || "1 standard serving") + "</p>" +
        "<p class='dish-meta'><strong>Est. Nutrition:</strong> " + dish.calories + " kcal &bull; " + dish.protein + "g protein</p>" +
      "</div>" +
      "<div class='dish-actions'>" +
        "<span class='small-note'>&#9733; " + escapeHtml(avgLabel) + "</span>" +
        "<button type='button' class='fav-btn" + (isFav ? " faved" : "") + "' onclick='toggleFavourite(" + dish.id + ")'>" +
          (isFav ? "&#9829; Saved" : "&#9825; Favourite") +
        "</button>" +
      "</div>" +
    "</article>"
  );
}

function renderMenu() {
  var data = getData();
  buildDayBar("menu-day-bar", selectedMenuDay, "selectMenuDay");

  var favCountEl = document.getElementById("fav-count");
  if (favCountEl) {
    favCountEl.textContent = data.favourites.length;
  }

  var query = document.getElementById("search-input").value.trim().toLowerCase();
  var dayFilter = document.getElementById("filter-day").value;
  var mealFilter = document.getElementById("filter-meal").value;
  var catFilter = document.getElementById("filter-category").value;
  var favOnly = document.getElementById("filter-favourites").checked;

  // Smart search rule: typing a search query searches across ALL 7 days automatically!
  var isSearchMode = query !== "" || dayFilter !== "selected" || mealFilter !== "All" || catFilter !== "All" || favOnly;

  var filtered = data.menu.filter(function(item) {
    // Day check
    if (query === "" && dayFilter === "selected") {
      if (item.day !== selectedMenuDay) return false;
    } else if (dayFilter !== "All" && dayFilter !== "selected") {
      if (item.day !== dayFilter) return false;
    }

    // Meal check
    if (mealFilter !== "All" && item.meal !== mealFilter) return false;

    // Food category check
    if (catFilter !== "All") {
      if (catFilter === "Special") {
        if (item.category !== "Special" && !item.isSpecial && !item.isHighlight) return false;
      } else {
        if (item.category !== catFilter) return false;
      }
    }

    // Favourites check
    if (favOnly && data.favourites.indexOf(item.id) === -1) return false;

    // Text search check across dish name, description, day, meal, category
    if (query !== "") {
      var haystack = (item.name + " " + item.desc + " " + item.day + " " + item.meal + " " + item.category).toLowerCase();
      if (haystack.indexOf(query) === -1) return false;
    }

    return true;
  });

  var infoEl = document.getElementById("menu-results-info");
  var container = document.getElementById("menu-container");

  if (filtered.length === 0) {
    infoEl.textContent = "Showing 0 matching dishes.";
    container.innerHTML =
      "<div class='card' style='text-align:center;'>" +
        "<p><strong>No matching dish found.</strong></p>" +
        "<p class='small-note'>Try a different search word (like Pasta, Biryani, or Dosa) or click Clear Search &amp; Filters.</p>" +
      "</div>";
    return;
  }

  if (isSearchMode) {
    var searchNote = query !== ""
      ? "Search results across the weekly menu for \"" + query + "\": " + filtered.length + " dish(es) found."
      : "Showing " + filtered.length + " dish(es) matching your active filters.";
    infoEl.textContent = searchNote;

    var cardsHtml = "<div class='card-grid'>";
    for (var i = 0; i < filtered.length; i++) {
      cardsHtml += buildDishCardHtml(filtered[i], true, data.favourites);
    }
    cardsHtml += "</div>";
    container.innerHTML = cardsHtml;
  } else {
    infoEl.textContent = "Showing " + selectedMenuDay + "'s full mess schedule (" + filtered.length + " items).";
    var dayHtml = "";
    for (var m = 0; m < MEAL_ORDER.length; m++) {
      var mealName = MEAL_ORDER[m];
      var mealItems = filtered.filter(function(item) {
        return item.meal === mealName;
      });
      if (mealItems.length === 0) continue;

      dayHtml +=
        "<div class='meal-heading'>" +
          "<strong>" + escapeHtml(mealName) + "</strong>" +
          "<span>" + escapeHtml(getMealTimeLabel(mealName)) + "</span>" +
        "</div>" +
        "<div class='card-grid'>";
      for (var d = 0; d < mealItems.length; d++) {
        dayHtml += buildDishCardHtml(mealItems[d], false, data.favourites);
      }
      dayHtml += "</div>";
    }
    container.innerHTML = dayHtml;
  }
}

function clearMenuFilters() {
  document.getElementById("search-input").value = "";
  document.getElementById("filter-day").value = "selected";
  document.getElementById("filter-meal").value = "All";
  document.getElementById("filter-category").value = "All";
  document.getElementById("filter-favourites").checked = false;
  renderMenu();
}

// Bonus: Printable Weekly Menu (Save as PDF using browser print dialog)
function printWeeklyMenu() {
  var data = getData();
  var printEl = document.getElementById("print-menu-section");
  var html =
    "<h1>HallBite &mdash; SNVH Weekly Mess Menu</h1>" +
    "<p>IIT Kharagpur &bull; Breakfast 7:30–9:30 AM | Lunch 12:30–2:30 PM | Snacks 5:00–6:00 PM | Dinner 7:30–9:30 PM</p>";

  for (var i = 0; i < DAYS.length; i++) {
    var day = DAYS[i];
    var dayDishes = data.menu.filter(function(item) { return item.day === day; });
    html += "<h2>" + day + "</h2><table><thead><tr><th>Meal</th><th>Dish</th><th>Category</th><th>Nutrition (Est.)</th></tr></thead><tbody>";
    for (var j = 0; j < dayDishes.length; j++) {
      var d = dayDishes[j];
      var specialMark = (d.isSpecial || d.isHighlight) ? " [Special]" : "";
      html += "<tr><td>" + escapeHtml(d.meal) + "</td><td><strong>" + escapeHtml(d.name) + "</strong>" + specialMark + "</td><td>" + escapeHtml(d.category) + "</td><td>" + d.calories + " kcal, " + d.protein + "g P</td></tr>";
    }
    html += "</tbody></table>";
  }

  printEl.innerHTML = html;
  window.print();
}

// Bonus: Download Weekly Menu as CSV spreadsheet
function downloadWeeklyCsv() {
  var data = getData();
  var rows = [["Day", "Meal", "Time", "Dish Name", "Category", "Special", "Calories (kcal)", "Protein (g)", "Carbs (g)", "Fat (g)", "Fiber (g)", "Avg Rating"]];

  for (var i = 0; i < data.menu.length; i++) {
    var d = data.menu[i];
    rows.push([
      d.day,
      d.meal,
      getMealTimeLabel(d.meal),
      d.name,
      d.category,
      (d.isSpecial || d.isHighlight) ? "Yes" : "No",
      d.calories,
      d.protein,
      d.carbs,
      d.fat,
      d.fiber,
      getAverageRating(d).toFixed(2)
    ]);
  }

  var csvLines = [];
  for (var r = 0; r < rows.length; r++) {
    var cells = [];
    for (var c = 0; c < rows[r].length; c++) {
      var val = String(rows[r][c]).replace(/"/g, '""');
      cells.push('"' + val + '"');
    }
    csvLines.push(cells.join(","));
  }

  var blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
  var url = URL.createObjectURL(blob);
  var link = document.createElement("a");
  link.href = url;
  link.download = "SNVH_Weekly_Mess_Menu.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// =========================================================
// 4. FOOD-O-METER & MESS WRAPPED
// =========================================================
function selectStar(dishId, stars) {
  pendingStarSelections[dishId] = stars;
  var group = document.getElementById("stars-" + dishId);
  if (!group) return;
  var btns = group.querySelectorAll(".star-btn");
  for (var i = 0; i < btns.length; i++) {
    var val = Number(btns[i].getAttribute("data-star"));
    if (val <= stars) {
      btns[i].classList.add("selected");
    } else {
      btns[i].classList.remove("selected");
    }
  }
}

function submitDishRating(dishId) {
  var stars = pendingStarSelections[dishId];
  if (!stars) {
    showMessage("rating-message", "Please click 1 to 5 stars for that dish before clicking Submit Rating.", true);
    return;
  }

  var data = getData();
  var targetDish = null;
  for (var i = 0; i < data.menu.length; i++) {
    if (data.menu[i].id === dishId) {
      if (!Array.isArray(data.menu[i].ratings)) data.menu[i].ratings = [];
      data.menu[i].ratings.push(stars);
      targetDish = data.menu[i];
      break;
    }
  }

  saveData(data);
  delete pendingStarSelections[dishId];
  renderRatings();

  if (targetDish) {
    var newAvg = getAverageRating(targetDish).toFixed(1);
    showMessage("rating-message", "Thank you! You rated \"" + targetDish.name + "\" " + stars + "/5. New average: " + newAvg + "/5.", false);
  }
}

function renderRatings() {
  var data = getData();
  var rated = data.menu.slice().sort(function(a, b) {
    return getAverageRating(b) - getAverageRating(a);
  });

  // Highest-rated dish banner
  var banner = document.getElementById("top-dish-banner");
  if (rated.length > 0) {
    var best = rated[0];
    banner.innerHTML =
      "<h3>Highest-Rated Dish of the Week</h3>" +
      "<p style='font-size:1.25rem; margin:4px 0;'><strong>" + escapeHtml(best.name) + "</strong></p>" +
      "<p class='accent-text' style='margin:0;'>&#9733; " + getAverageRating(best).toFixed(2) + " / 5 (" + best.ratings.length + " ratings) &bull; " + escapeHtml(best.day) + " " + escapeHtml(best.meal) + "</p>";
  } else {
    banner.innerHTML = "<p>No dishes listed yet.</p>";
  }

  // Popular (Top 3) visual bars
  var top3 = rated.slice(0, 3);
  var popHtml = "<h3 style='margin-top:0; color:orange;'>Most Popular Dishes</h3>";
  for (var i = 0; i < top3.length; i++) {
    var avg = getAverageRating(top3[i]);
    var pct = Math.round((avg / 5) * 100);
    popHtml +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + escapeHtml(top3[i].name) + "</span><strong>" + avg.toFixed(1) + "/5</strong></div>" +
        "<div class='bar-track'><div class='bar-fill bar-fill-green' style='width:" + pct + "%;'></div></div>" +
      "</div>";
  }
  document.getElementById("popular-dishes-box").innerHTML = popHtml;

  // Least-rated (Bottom 3) visual bars
  var ratedOnly = rated.filter(function(item) { return item.ratings && item.ratings.length > 0; });
  var bottom3 = ratedOnly.slice(-3).reverse();
  var lowHtml = "<h3 style='margin-top:0; color:orange;'>Least-Rated Dishes (Needs Attention)</h3>";
  for (var j = 0; j < bottom3.length; j++) {
    var lAvg = getAverageRating(bottom3[j]);
    var lPct = Math.round((lAvg / 5) * 100);
    lowHtml +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + escapeHtml(bottom3[j].name) + "</span><strong>" + lAvg.toFixed(1) + "/5</strong></div>" +
        "<div class='bar-track'><div class='bar-fill bar-fill-red' style='width:" + lPct + "%;'></div></div>" +
      "</div>";
  }
  document.getElementById("least-rated-dishes-box").innerHTML = lowHtml;

  // Mess Wrapped Weekly Food Recap
  renderMessWrapped(data);

  // Dish rating cards list
  var dayF = document.getElementById("rating-filter-day").value;
  var mealF = document.getElementById("rating-filter-meal").value;
  var filtered = data.menu.filter(function(item) {
    if (dayF !== "All" && item.day !== dayF) return false;
    if (mealF !== "All" && item.meal !== mealF) return false;
    return true;
  });

  var listHtml = "";
  for (var k = 0; k < filtered.length; k++) {
    var dish = filtered[k];
    var dAvg = getAverageRating(dish);
    var dCount = dish.ratings ? dish.ratings.length : 0;
    var selectedStars = pendingStarSelections[dish.id] || 0;
    var starBtns = "";
    for (var s = 1; s <= 5; s++) {
      starBtns += "<button type='button' class='star-btn" + (s <= selectedStars ? " selected" : "") + "' data-star='" + s + "' onclick='selectStar(" + dish.id + ", " + s + ")'>&#9733;</button>";
    }

    listHtml +=
      "<article class='dish-card'>" +
        "<div>" +
          "<span class='" + getCategoryBadgeClass(dish.category) + "'>" + escapeHtml(dish.category) + "</span>" +
          "<h4>" + escapeHtml(dish.name) + "</h4>" +
          "<p class='dish-meta'>" + escapeHtml(dish.day) + " &bull; " + escapeHtml(dish.meal) + "</p>" +
          "<p class='dish-meta'>Average: <strong>" + (dCount > 0 ? dAvg.toFixed(1) : "—") + " / 5</strong> (" + dCount + " ratings)</p>" +
        "</div>" +
        "<div>" +
          "<div class='star-group' id='stars-" + dish.id + "'>" + starBtns + "</div>" +
          "<div><button type='button' class='btn-small' onclick='submitDishRating(" + dish.id + ")'>Submit Rating</button></div>" +
        "</div>" +
      "</article>";
  }
  document.getElementById("rating-list-container").innerHTML = listHtml || "<p>No dishes match that filter.</p>";
}

function renderMessWrapped(data) {
  var totalRatings = 0;
  var mealStats = {};
  var catStats = {};

  for (var i = 0; i < MEAL_ORDER.length; i++) {
    mealStats[MEAL_ORDER[i]] = { sum: 0, count: 0 };
  }
  for (var c = 0; c < FOOD_CATEGORIES.length; c++) {
    catStats[FOOD_CATEGORIES[c]] = { sum: 0, count: 0 };
  }

  for (var j = 0; j < data.menu.length; j++) {
    var d = data.menu[j];
    var rList = d.ratings || [];
    for (var r = 0; r < rList.length; r++) {
      var val = Number(rList[r]);
      totalRatings++;
      if (mealStats[d.meal]) {
        mealStats[d.meal].sum += val;
        mealStats[d.meal].count++;
      }
      if (catStats[d.category]) {
        catStats[d.category].sum += val;
        catStats[d.category].count++;
      }
    }
  }

  // Find highest-rated meal slot
  var bestMeal = "—";
  var bestMealAvg = 0;
  var mealBars = "";
  for (var m = 0; m < MEAL_ORDER.length; m++) {
    var mName = MEAL_ORDER[m];
    var mAvg = mealStats[mName].count > 0 ? mealStats[mName].sum / mealStats[mName].count : 0;
    if (mAvg > bestMealAvg) {
      bestMealAvg = mAvg;
      bestMeal = mName;
    }
    mealBars +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + mName + " (" + mealStats[mName].count + " ratings)</span><strong>" + mAvg.toFixed(2) + "/5</strong></div>" +
        "<div class='bar-track'><div class='bar-fill' style='width:" + Math.round((mAvg / 5) * 100) + "%;'></div></div>" +
      "</div>";
  }

  // Find most popular category by rating count
  var bestCat = "—";
  var bestCatCount = 0;
  var catBars = "";
  for (var fc = 0; fc < FOOD_CATEGORIES.length; fc++) {
    var cName = FOOD_CATEGORIES[fc];
    var cAvg = catStats[cName].count > 0 ? catStats[cName].sum / catStats[cName].count : 0;
    if (catStats[cName].count > bestCatCount) {
      bestCatCount = catStats[cName].count;
      bestCat = cName;
    }
    catBars +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + cName + " (" + catStats[cName].count + " ratings)</span><strong>" + cAvg.toFixed(2) + "/5</strong></div>" +
        "<div class='bar-track'><div class='bar-fill bar-fill-blue' style='width:" + Math.round((cAvg / 5) * 100) + "%;'></div></div>" +
      "</div>";
  }

  document.getElementById("mess-wrapped-box").innerHTML =
    "<div class='stat-grid'>" +
      "<div class='stat-tile'><div class='stat-number'>" + totalRatings + "</div><div class='stat-label'>Total Ratings Submitted</div></div>" +
      "<div class='stat-tile'><div class='stat-number'>" + escapeHtml(bestMeal) + "</div><div class='stat-label'>Highest-Rated Meal Slot</div></div>" +
      "<div class='stat-tile'><div class='stat-number'>" + escapeHtml(bestCat) + "</div><div class='stat-label'>Most Reviewed Category</div></div>" +
    "</div>" +
    "<div class='row'>" +
      "<div class='col'><h4>Average Rating by Meal Slot</h4>" + mealBars + "</div>" +
      "<div class='col'><h4>Average Rating by Food Category</h4>" + catBars + "</div>" +
    "</div>";
}

// =========================================================
// 5. NUTRITRACK TAB (Daily Nutrition Attainable per Meal)
// =========================================================
function selectNutriDay(dayName) {
  selectedNutriDay = dayName;
  renderNutrition();
}

function makePercentBar(label, value, unit, target, colorClass) {
  var pct = target > 0 ? Math.round((value / target) * 100) : 0;
  var barWidth = pct > 100 ? 100 : pct;
  return (
    "<div class='bar-row'>" +
      "<div class='bar-label'><span>" + label + ": <strong>" + value + unit + "</strong></span><span>" + pct + "% of daily</span></div>" +
      "<div class='bar-track'><div class='bar-fill " + colorClass + "' style='width:" + barWidth + "%;'></div></div>" +
    "</div>"
  );
}

function renderNutrition() {
  var data = getData();
  var goals = data.nutritionGoals;
  buildDayBar("nutri-day-bar", selectedNutriDay, "selectNutriDay");

  // Fill goal form inputs
  document.getElementById("goal-calories").value = goals.calories;
  document.getElementById("goal-protein").value = goals.protein;
  document.getElementById("goal-carbs").value = goals.carbs;
  document.getElementById("goal-fat").value = goals.fat;
  document.getElementById("goal-fiber").value = goals.fiber;

  document.getElementById("nutri-day-heading").textContent =
    selectedNutriDay + ": Daily Nutrition Attainable by Each Meal";

  var dayDishes = data.menu.filter(function(item) { return item.day === selectedNutriDay; });

  var dayTotal = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  var cardsHtml = "";
  var tableRows = "";

  for (var m = 0; m < MEAL_ORDER.length; m++) {
    var mealName = MEAL_ORDER[m];
    var slotItems = dayDishes.filter(function(item) { return item.meal === mealName; });
    var mealSum = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
    var dishNames = [];

    for (var i = 0; i < slotItems.length; i++) {
      var d = slotItems[i];
      var cal = Number(d.calories) || 0;
      var pro = Number(d.protein) || 0;
      var carb = Number(d.carbs) || 0;
      var fat = Number(d.fat) || 0;
      var fib = Number(d.fiber) || 0;

      mealSum.calories += cal;
      mealSum.protein += pro;
      mealSum.carbs += carb;
      mealSum.fat += fat;
      mealSum.fiber += fib;

      dayTotal.calories += cal;
      dayTotal.protein += pro;
      dayTotal.carbs += carb;
      dayTotal.fat += fat;
      dayTotal.fiber += fib;

      dishNames.push(escapeHtml(d.name));
      var calPct = goals.calories > 0 ? Math.round((cal / goals.calories) * 100) : 0;
      var proPct = goals.protein > 0 ? Math.round((pro / goals.protein) * 100) : 0;

      tableRows +=
        "<tr>" +
          "<td><strong>" + escapeHtml(mealName) + "</strong></td>" +
          "<td>" + escapeHtml(d.name) + "</td>" +
          "<td>" + escapeHtml(d.serving || "1 serving") + "</td>" +
          "<td>" + cal + " kcal (" + calPct + "%)</td>" +
          "<td>" + pro + "g (" + proPct + "%)</td>" +
          "<td>" + carb + "g</td>" +
          "<td>" + fat + "g</td>" +
          "<td>" + fib + "g</td>" +
        "</tr>";
    }

    cardsHtml +=
      "<div class='col card'>" +
        "<h3 style='margin-top:0; color:orange;'>" + escapeHtml(mealName) + "</h3>" +
        "<p class='small-note' style='margin-top:0;'>" + escapeHtml(getMealTimeLabel(mealName)) + "<br>" +
        (dishNames.length > 0 ? dishNames.join(" + ") : "No dishes listed") + "</p>" +
        makePercentBar("Calories", mealSum.calories, " kcal", goals.calories, "") +
        makePercentBar("Protein", mealSum.protein, "g", goals.protein, "bar-fill-green") +
        makePercentBar("Carbs", mealSum.carbs, "g", goals.carbs, "bar-fill-blue") +
        makePercentBar("Fat", mealSum.fat, "g", goals.fat, "bar-fill-red") +
        makePercentBar("Fiber", mealSum.fiber, "g", goals.fiber, "bar-fill-purple") +
      "</div>";
  }

  document.getElementById("nutri-meal-cards").innerHTML = cardsHtml;

  // Full day totals row
  function pctOf(val, goal) {
    return goal > 0 ? Math.round((val / goal) * 100) + "%" : "0%";
  }

  var tableHtml =
    "<table>" +
      "<thead><tr>" +
        "<th>Meal</th><th>Dish</th><th>Serving</th><th>Calories (% Daily)</th><th>Protein (% Daily)</th><th>Carbs</th><th>Fat</th><th>Fiber</th>" +
      "</tr></thead>" +
      "<tbody>" +
        (tableRows || "<tr><td colspan='8'>No dishes scheduled for " + escapeHtml(selectedNutriDay) + ".</td></tr>") +
        "<tr class='total-row'>" +
          "<td colspan='3'>Full-Day Total (All 4 Meals Combined)</td>" +
          "<td>" + dayTotal.calories + " kcal (" + pctOf(dayTotal.calories, goals.calories) + ")</td>" +
          "<td>" + dayTotal.protein + "g (" + pctOf(dayTotal.protein, goals.protein) + ")</td>" +
          "<td>" + dayTotal.carbs + "g (" + pctOf(dayTotal.carbs, goals.carbs) + ")</td>" +
          "<td>" + dayTotal.fat + "g (" + pctOf(dayTotal.fat, goals.fat) + ")</td>" +
          "<td>" + dayTotal.fiber + "g (" + pctOf(dayTotal.fiber, goals.fiber) + ")</td>" +
        "</tr>" +
      "</tbody>" +
    "</table>";

  document.getElementById("nutri-table-wrap").innerHTML = tableHtml;
}

// =========================================================
// 6. COMMUNITY & FEEDBACK (Mess Poll + Anonymous Board)
// =========================================================
function castPollVote(event) {
  event.preventDefault();
  var data = getData();
  var poll = data.poll;

  if (data.votedPollIds.indexOf(poll.id) !== -1) {
    showMessage("poll-message", "You have already voted in this poll. Thank you!", true);
    return;
  }

  var chosen = document.querySelector("input[name='poll-choice']:checked");
  if (!chosen) {
    showMessage("poll-message", "Please choose one option before clicking Cast My Vote.", true);
    return;
  }

  var optId = chosen.value;
  for (var i = 0; i < poll.options.length; i++) {
    if (poll.options[i].id === optId) {
      poll.options[i].votes = (Number(poll.options[i].votes) || 0) + 1;
      break;
    }
  }
  data.votedPollIds.push(poll.id);
  saveData(data);

  renderCommunity();
  showMessage("poll-message", "Vote recorded! Thank you for shaping SNVH's menu.", false);
}

function renderCommunity() {
  var data = getData();
  var poll = data.poll;
  var hasVoted = data.votedPollIds.indexOf(poll.id) !== -1;

  // Poll totals and most popular choice
  var totalVotes = 0;
  var maxVotes = -1;
  for (var i = 0; i < poll.options.length; i++) {
    var v = Number(poll.options[i].votes) || 0;
    totalVotes += v;
    if (v > maxVotes) maxVotes = v;
  }

  var pollHtml = "<p><strong>" + escapeHtml(poll.question) + "</strong></p>";
  pollHtml += "<p class='small-note'>Total participation: " + totalVotes + " vote(s) " + (hasVoted ? "&bull; <strong style='color:orange;'>You have voted</strong>" : "") + "</p>";

  if (!hasVoted) {
    pollHtml += "<form id='poll-vote-form'>";
    for (var j = 0; j < poll.options.length; j++) {
      var opt = poll.options[j];
      pollHtml +=
        "<label class='checkbox-label' style='display:block; margin-bottom:8px; padding:8px; border:1px solid #5c8080; border-radius:3px;'>" +
          "<input type='radio' name='poll-choice' value='" + escapeHtml(opt.id) + "'> " +
          escapeHtml(opt.label) +
        "</label>";
    }
    pollHtml += "<button type='submit'>Cast My Vote</button></form>";
  }

  pollHtml += "<div style='margin-top:14px;'><h4>Live Poll Results</h4>";
  for (var k = 0; k < poll.options.length; k++) {
    var o = poll.options[k];
    var votes = Number(o.votes) || 0;
    var pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
    var isLeader = (votes === maxVotes && totalVotes > 0);
    var leaderBadge = isLeader ? " <span class='badge badge-special'>Most Popular</span>" : "";
    pollHtml +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + escapeHtml(o.label) + leaderBadge + "</span><strong>" + votes + " votes (" + pct + "%)</strong></div>" +
        "<div class='bar-track'><div class='bar-fill" + (isLeader ? " bar-fill-green" : "") + "' style='width:" + pct + "%;'></div></div>" +
      "</div>";
  }
  pollHtml += "</div>";

  var pollContainer = document.getElementById("poll-container");
  pollContainer.innerHTML = pollHtml;

  var voteForm = document.getElementById("poll-vote-form");
  if (voteForm) {
    voteForm.addEventListener("submit", castPollVote);
  }

  // Feedback Board
  renderFeedbackBoard(data);
}

function getStatusBadgeClass(status) {
  if (status === "Resolved") return "badge badge-resolved";
  if (status === "Reviewed") return "badge badge-reviewed";
  return "badge badge-pending";
}

function renderFeedbackBoard(data) {
  var statusFilter = document.getElementById("feedback-status-filter").value;
  var items = data.feedback.slice().reverse().filter(function(fb) {
    if (statusFilter === "All") return true;
    return fb.status === statusFilter;
  });

  if (items.length === 0) {
    document.getElementById("feedback-board").innerHTML =
      "<p class='small-note'>No feedback submissions match this status filter yet.</p>";
    return;
  }

  var html =
    "<table>" +
      "<thead><tr><th>Date</th><th>Category</th><th>Dish / Counter</th><th>Anonymous Feedback</th><th>Status</th></tr></thead>" +
      "<tbody>";
  for (var i = 0; i < items.length; i++) {
    var fb = items[i];
    html +=
      "<tr>" +
        "<td>" + escapeHtml(fb.date) + "</td>" +
        "<td><strong>" + escapeHtml(fb.category) + "</strong></td>" +
        "<td>" + escapeHtml(fb.dishRef || "—") + "</td>" +
        "<td>" + escapeHtml(fb.text) + "</td>" +
        "<td><span class='" + getStatusBadgeClass(fb.status) + "'>" + escapeHtml(fb.status) + "</span></td>" +
      "</tr>";
  }
  html += "</tbody></table>";
  document.getElementById("feedback-board").innerHTML = html;
}

// =========================================================
// 7. INITIALIZE EVENTS WHEN PAGE LOADS
// =========================================================
document.addEventListener("DOMContentLoaded", function() {
  applySavedTheme();

  // Theme toggle
  document.getElementById("theme-toggle-btn").addEventListener("click", toggleTheme);

  // Navigation tab buttons
  var navButtons = document.querySelectorAll(".nav-btn");
  for (var i = 0; i < navButtons.length; i++) {
    navButtons[i].addEventListener("click", function() {
      switchTab(this.getAttribute("data-tab"));
    });
  }

  // Menu search & filter listeners
  document.getElementById("search-input").addEventListener("input", renderMenu);
  document.getElementById("filter-day").addEventListener("change", renderMenu);
  document.getElementById("filter-meal").addEventListener("change", renderMenu);
  document.getElementById("filter-category").addEventListener("change", renderMenu);
  document.getElementById("filter-favourites").addEventListener("change", renderMenu);
  document.getElementById("clear-filters-btn").addEventListener("click", clearMenuFilters);
  document.getElementById("print-menu-btn").addEventListener("click", printWeeklyMenu);
  document.getElementById("download-csv-btn").addEventListener("click", downloadWeeklyCsv);

  // Rating filters
  document.getElementById("rating-filter-day").addEventListener("change", renderRatings);
  document.getElementById("rating-filter-meal").addEventListener("change", renderRatings);

  // Nutrition target form
  document.getElementById("nutrition-goal-form").addEventListener("submit", function(event) {
    event.preventDefault();
    var data = getData();
    data.nutritionGoals = {
      calories: Number(document.getElementById("goal-calories").value) || 2200,
      protein: Number(document.getElementById("goal-protein").value) || 80,
      carbs: Number(document.getElementById("goal-carbs").value) || 275,
      fat: Number(document.getElementById("goal-fat").value) || 70,
      fiber: Number(document.getElementById("goal-fiber").value) || 30
    };
    saveData(data);
    renderNutrition();
    showMessage("nutri-goal-msg", "Daily nutrition targets updated and saved!", false);
  });

  document.getElementById("reset-goals-btn").addEventListener("click", function() {
    var data = getData();
    data.nutritionGoals = cloneData(DEFAULT_NUTRITION_GOALS);
    saveData(data);
    renderNutrition();
    showMessage("nutri-goal-msg", "Targets reset to default student reference values.", false);
  });

  // Feedback submission form
  document.getElementById("feedback-form").addEventListener("submit", function(event) {
    event.preventDefault();
    var cat = document.getElementById("feedback-category").value;
    var dishRef = document.getElementById("feedback-dish").value.trim();
    var text = document.getElementById("feedback-text").value.trim();

    if (text.length < 5) {
      showMessage("feedback-message", "Please enter at least 5 characters so your feedback is helpful.", true);
      return;
    }

    var data = getData();
    var todayStr = new Date().toISOString().slice(0, 10);
    var nextId = Date.now();
    data.feedback.push({
      id: nextId,
      category: cat,
      dishRef: dishRef,
      text: text,
      date: todayStr,
      status: "Pending"
    });
    saveData(data);

    document.getElementById("feedback-dish").value = "";
    document.getElementById("feedback-text").value = "";
    renderFeedbackBoard(data);
    showMessage("feedback-message", "Anonymous feedback submitted! Status is set to Pending for admin review.", false);
  });

  document.getElementById("feedback-status-filter").addEventListener("change", function() {
    renderFeedbackBoard(getData());
  });

  // Initial Home render + update Next Meal timer every 30 seconds
  renderHome();
  setInterval(function() {
    renderNextMealBox(getData());
  }, 30000);
});
