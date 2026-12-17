// =========================================================
// admin.js — Mess Admin Dashboard JavaScript for HallBite
// Manages login gate, stats, menu CRUD, feedback & polls.
// =========================================================

function showAdminMsg(elementId, text, isError) {
  var box = document.getElementById(elementId);
  if (!box) return;
  box.textContent = text;
  box.className = "msg-box show " + (isError ? "msg-error" : "msg-success");
}

// =========================================================
// 1. ADMIN LOGIN GATE (Session-based Demo Authentication)
// =========================================================
function isAdminLoggedIn() {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
  } catch (err) {
    return false;
  }
}

function updateAuthUI() {
  var loggedIn = isAdminLoggedIn();
  document.getElementById("admin-login-section").style.display = loggedIn ? "none" : "block";
  document.getElementById("admin-app-section").style.display = loggedIn ? "block" : "none";
  document.getElementById("admin-logout-btn").style.display = loggedIn ? "inline-block" : "none";

  if (loggedIn) {
    renderAdminStats();
    renderAdminMenu();
    renderAdminFeedback();
    renderAdminPolls();
  }
}

// =========================================================
// 2. ADMIN TAB NAVIGATION
// =========================================================
function switchAdminTab(tabName) {
  var sections = document.querySelectorAll("#admin-app-section .tab-section");
  for (var i = 0; i < sections.length; i++) {
    sections[i].classList.remove("active");
  }

  var buttons = document.querySelectorAll("#admin-app-section .nav-btn");
  for (var j = 0; j < buttons.length; j++) {
    if (buttons[j].getAttribute("data-admin-tab") === tabName) {
      buttons[j].classList.add("active");
    } else {
      buttons[j].classList.remove("active");
    }
  }

  var target = document.getElementById("admin-tab-" + tabName);
  if (target) target.classList.add("active");

  if (tabName === "stats") renderAdminStats();
  if (tabName === "menu") renderAdminMenu();
  if (tabName === "feedback") renderAdminFeedback();
  if (tabName === "polls") renderAdminPolls();
}

// =========================================================
// 3. DASHBOARD STATISTICS
// =========================================================
function renderAdminStats() {
  var data = getData();

  var totalDishes = data.menu.length;
  var ratingSum = 0;
  var ratingCount = 0;
  var bestDish = null;

  for (var i = 0; i < data.menu.length; i++) {
    var d = data.menu[i];
    var rList = d.ratings || [];
    for (var r = 0; r < rList.length; r++) {
      ratingSum += Number(rList[r]);
      ratingCount++;
    }
    if (!bestDish || getAverageRating(d) > getAverageRating(bestDish)) {
      bestDish = d;
    }
  }
  var overallAvg = ratingCount > 0 ? (ratingSum / ratingCount).toFixed(2) : "—";

  var totalFb = data.feedback.length;
  var pendingFb = 0;
  var reviewedFb = 0;
  var resolvedFb = 0;
  for (var f = 0; f < data.feedback.length; f++) {
    var st = data.feedback[f].status;
    if (st === "Pending") pendingFb++;
    else if (st === "Reviewed") reviewedFb++;
    else if (st === "Resolved") resolvedFb++;
  }

  var totalVotes = 0;
  var topOpt = null;
  for (var p = 0; p < data.poll.options.length; p++) {
    var v = Number(data.poll.options[p].votes) || 0;
    totalVotes += v;
    if (!topOpt || v > topOpt.votes) topOpt = data.poll.options[p];
  }

  document.getElementById("admin-stat-tiles").innerHTML =
    "<div class='stat-tile'><div class='stat-number'>" + totalDishes + "</div><div class='stat-label'>Total Dishes Listed</div></div>" +
    "<div class='stat-tile'><div class='stat-number'>" + overallAvg + "/5</div><div class='stat-label'>Average Rating (" + ratingCount + " votes)</div></div>" +
    "<div class='stat-tile'><div class='stat-number'>" + totalFb + "</div><div class='stat-label'>Total Feedback</div></div>" +
    "<div class='stat-tile'><div class='stat-number'>" + pendingFb + "</div><div class='stat-label'>Pending Feedback</div></div>" +
    "<div class='stat-tile'><div class='stat-number'>" + reviewedFb + "</div><div class='stat-label'>Reviewed Feedback</div></div>" +
    "<div class='stat-tile'><div class='stat-number'>" + resolvedFb + "</div><div class='stat-label'>Resolved Feedback</div></div>" +
    "<div class='stat-tile'><div class='stat-number'>" + totalVotes + "</div><div class='stat-label'>Active Poll Votes</div></div>";

  // Most popular dish card
  var popHtml = "<h3 style='margin-top:0; color:orange;'>Most Popular Dish of the Week</h3>";
  if (bestDish) {
    popHtml +=
      "<p><strong>" + escapeHtml(bestDish.name) + "</strong></p>" +
      "<p class='small-note'>" + escapeHtml(bestDish.day) + " &bull; " + escapeHtml(bestDish.meal) + "<br>" +
      "Average rating: <strong>" + getAverageRating(bestDish).toFixed(2) + "/5</strong> (" + (bestDish.ratings ? bestDish.ratings.length : 0) + " ratings)</p>";
  } else {
    popHtml += "<p class='small-note'>No dishes added yet.</p>";
  }
  document.getElementById("admin-popular-dish-card").innerHTML = popHtml;

  // Poll summary card
  var pollHtml = "<h3 style='margin-top:0; color:orange;'>Current Poll Participation</h3>";
  pollHtml += "<p><strong>" + escapeHtml(data.poll.question) + "</strong></p>";
  pollHtml += "<p class='small-note'>Total Votes: <strong>" + totalVotes + "</strong><br>Leading Choice: <strong>" + (topOpt ? escapeHtml(topOpt.label) + " (" + topOpt.votes + ")" : "—") + "</strong></p>";
  document.getElementById("admin-poll-summary-card").innerHTML = pollHtml;
}

// =========================================================
// 4. MENU MANAGEMENT (Add, Edit, Delete, Toggle Special)
// =========================================================
function getPresetImageUrl(presetKey, label) {
  var bgMap = {
    plate: "#3b5f5f",
    bowl: "#7c4a1d",
    pasta: "#5c4d2e",
    cup: "#6b3e26",
    dessert: "#5e365f"
  };
  return makeFoodImage(label, bgMap[presetKey] || "#3b5f5f", presetKey || "plate");
}

function renderAdminMenu() {
  var data = getData();
  var dayFilter = document.getElementById("admin-menu-day-filter").value;

  var items = data.menu.filter(function(item) {
    return dayFilter === "All" || item.day === dayFilter;
  });

  if (items.length === 0) {
    document.getElementById("admin-menu-table-wrap").innerHTML = "<p class='small-note'>No dishes found for this day.</p>";
    return;
  }

  var html =
    "<table>" +
      "<thead><tr><th>Day / Meal</th><th>Dish &amp; Details</th><th>Category</th><th>Nutrition</th><th>Rating</th><th>Actions</th></tr></thead>" +
      "<tbody>";

  for (var i = 0; i < items.length; i++) {
    var d = items[i];
    var avg = d.ratings && d.ratings.length > 0 ? getAverageRating(d).toFixed(1) + "/5" : "—";
    var specialBtnText = d.isSpecial ? "Unmark Special" : "Mark Special";
    var hlBtnText = d.isHighlight ? "Unhighlight" : "Highlight";

    html +=
      "<tr>" +
        "<td><strong>" + escapeHtml(d.day) + "</strong><br><span class='small-note'>" + escapeHtml(d.meal) + "</span></td>" +
        "<td><strong>" + escapeHtml(d.name) + "</strong>" +
          (d.isSpecial ? " <span class='badge badge-special'>Special</span>" : "") +
          (d.isHighlight ? " <span class='badge badge-highlight'>Highlight</span>" : "") +
          "<br><span class='small-note'>" + escapeHtml(d.desc) + "</span></td>" +
        "<td><span class='" + getCategoryBadgeClass(d.category) + "'>" + escapeHtml(d.category) + "</span></td>" +
        "<td class='small-note'>" + d.calories + " kcal<br>" + d.protein + "g P &bull; " + d.carbs + "g C &bull; " + d.fat + "g F</td>" +
        "<td>" + avg + "</td>" +
        "<td>" +
          "<div style='display:flex; flex-direction:column; gap:4px;'>" +
            "<button type='button' class='btn-small' onclick='startEditDish(" + d.id + ")'>Edit</button>" +
            "<button type='button' class='btn-outline btn-small' onclick='toggleDishSpecial(" + d.id + ")'>" + specialBtnText + "</button>" +
            "<button type='button' class='btn-secondary btn-small' onclick='toggleDishHighlight(" + d.id + ")'>" + hlBtnText + "</button>" +
            "<button type='button' class='btn-danger btn-small' onclick='deleteDish(" + d.id + ")'>Delete</button>" +
          "</div>" +
        "</td>" +
      "</tr>";
  }

  html += "</tbody></table>";
  document.getElementById("admin-menu-table-wrap").innerHTML = html;
}

function startEditDish(dishId) {
  var data = getData();
  var dish = null;
  for (var i = 0; i < data.menu.length; i++) {
    if (data.menu[i].id === dishId) {
      dish = data.menu[i];
      break;
    }
  }
  if (!dish) return;

  document.getElementById("edit-dish-id").value = dish.id;
  document.getElementById("dish-name").value = dish.name;
  document.getElementById("dish-day").value = dish.day;
  document.getElementById("dish-meal").value = dish.meal;
  document.getElementById("dish-category").value = dish.category;
  document.getElementById("dish-serving").value = dish.serving || "";
  document.getElementById("dish-desc").value = dish.desc || "";
  document.getElementById("dish-image-url").value = (dish.image && dish.image.indexOf("http") === 0) ? dish.image : "";
  document.getElementById("dish-calories").value = dish.calories || 0;
  document.getElementById("dish-protein").value = dish.protein || 0;
  document.getElementById("dish-carbs").value = dish.carbs || 0;
  document.getElementById("dish-fat").value = dish.fat || 0;
  document.getElementById("dish-fiber").value = dish.fiber || 0;
  document.getElementById("dish-special").checked = Boolean(dish.isSpecial);
  document.getElementById("dish-highlight").checked = Boolean(dish.isHighlight);

  document.getElementById("dish-form-heading").textContent = "Edit Food Item: " + dish.name;
  document.getElementById("dish-submit-btn").textContent = "Save Changes";
  document.getElementById("dish-cancel-btn").style.display = "inline-block";

  window.scrollTo(0, 0);
}

function resetDishForm() {
  document.getElementById("dish-form").reset();
  document.getElementById("edit-dish-id").value = "";
  document.getElementById("dish-form-heading").textContent = "Add New Food Item";
  document.getElementById("dish-submit-btn").textContent = "Add Food Item";
  document.getElementById("dish-cancel-btn").style.display = "none";
}

function toggleDishSpecial(dishId) {
  var data = getData();
  for (var i = 0; i < data.menu.length; i++) {
    if (data.menu[i].id === dishId) {
      data.menu[i].isSpecial = !data.menu[i].isSpecial;
      break;
    }
  }
  saveData(data);
  renderAdminMenu();
  renderAdminStats();
}

function toggleDishHighlight(dishId) {
  var data = getData();
  for (var i = 0; i < data.menu.length; i++) {
    if (data.menu[i].id === dishId) {
      data.menu[i].isHighlight = !data.menu[i].isHighlight;
      break;
    }
  }
  saveData(data);
  renderAdminMenu();
  renderAdminStats();
}

function deleteDish(dishId) {
  if (!confirm("Delete this dish from the weekly menu?")) return;
  var data = getData();
  data.menu = data.menu.filter(function(item) { return item.id !== dishId; });
  data.favourites = data.favourites.filter(function(id) { return id !== dishId; });
  saveData(data);
  renderAdminMenu();
  renderAdminStats();
  showAdminMsg("admin-menu-msg", "Dish deleted from the menu.", false);
}

// =========================================================
// 5. FEEDBACK MANAGEMENT & TRENDS
// =========================================================
function updateFeedbackStatus(fbId, newStatus) {
  var data = getData();
  for (var i = 0; i < data.feedback.length; i++) {
    if (data.feedback[i].id === fbId) {
      data.feedback[i].status = newStatus;
      break;
    }
  }
  saveData(data);
  renderAdminFeedback();
  renderAdminStats();
  showAdminMsg("admin-fb-msg", "Feedback status updated to " + newStatus + ".", false);
}

function deleteFeedback(fbId) {
  if (!confirm("Remove this feedback entry?")) return;
  var data = getData();
  data.feedback = data.feedback.filter(function(item) { return item.id !== fbId; });
  saveData(data);
  renderAdminFeedback();
  renderAdminStats();
  showAdminMsg("admin-fb-msg", "Feedback entry removed.", false);
}

function renderAdminFeedback() {
  var data = getData();
  var total = data.feedback.length;

  // Category trends
  var catCounts = {};
  for (var c = 0; c < FEEDBACK_CATEGORIES.length; c++) {
    catCounts[FEEDBACK_CATEGORIES[c]] = 0;
  }
  var statusCounts = { Pending: 0, Reviewed: 0, Resolved: 0 };

  for (var i = 0; i < data.feedback.length; i++) {
    var fb = data.feedback[i];
    if (catCounts[fb.category] !== undefined) catCounts[fb.category]++;
    else catCounts[fb.category] = 1;

    if (statusCounts[fb.status] !== undefined) statusCounts[fb.status]++;
  }

  var catHtml = "<h3 style='margin-top:0; color:orange;'>Feedback Trends by Category</h3>";
  var keys = Object.keys(catCounts);
  for (var k = 0; k < keys.length; k++) {
    var name = keys[k];
    var count = catCounts[name];
    var pct = total > 0 ? Math.round((count / total) * 100) : 0;
    catHtml +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + escapeHtml(name) + "</span><strong>" + count + " (" + pct + "%)</strong></div>" +
        "<div class='bar-track'><div class='bar-fill' style='width:" + pct + "%;'></div></div>" +
      "</div>";
  }
  document.getElementById("admin-fb-category-trends").innerHTML = catHtml;

  var statusHtml = "<h3 style='margin-top:0; color:orange;'>Feedback Status Breakdown</h3>";
  var statuses = [
    { label: "Pending", cls: "bar-fill" },
    { label: "Reviewed", cls: "bar-fill-blue" },
    { label: "Resolved", cls: "bar-fill-green" }
  ];
  for (var s = 0; s < statuses.length; s++) {
    var stName = statuses[s].label;
    var stCnt = statusCounts[stName];
    var stPct = total > 0 ? Math.round((stCnt / total) * 100) : 0;
    statusHtml +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + stName + "</span><strong>" + stCnt + " (" + stPct + "%)</strong></div>" +
        "<div class='bar-track'><div class='bar-fill " + statuses[s].cls + "' style='width:" + stPct + "%;'></div></div>" +
      "</div>";
  }
  document.getElementById("admin-fb-status-trends").innerHTML = statusHtml;

  // Filtered feedback table
  var filterVal = document.getElementById("admin-fb-filter").value;
  var filtered = data.feedback.slice().reverse().filter(function(item) {
    return filterVal === "All" || item.status === filterVal;
  });

  if (filtered.length === 0) {
    document.getElementById("admin-fb-table-wrap").innerHTML = "<p class='small-note'>No feedback submissions in this view.</p>";
    return;
  }

  var html =
    "<table>" +
      "<thead><tr><th>Date</th><th>Category</th><th>Dish / Counter</th><th>Feedback Description</th><th>Update Status</th><th>Action</th></tr></thead>" +
      "<tbody>";

  for (var j = 0; j < filtered.length; j++) {
    var entry = filtered[j];
    html +=
      "<tr>" +
        "<td>" + escapeHtml(entry.date) + "</td>" +
        "<td><strong>" + escapeHtml(entry.category) + "</strong></td>" +
        "<td>" + escapeHtml(entry.dishRef || "—") + "</td>" +
        "<td>" + escapeHtml(entry.text) + "</td>" +
        "<td>" +
          "<select onchange='updateFeedbackStatus(" + entry.id + ", this.value)'>" +
            "<option value='Pending'" + (entry.status === "Pending" ? " selected" : "") + ">Pending</option>" +
            "<option value='Reviewed'" + (entry.status === "Reviewed" ? " selected" : "") + ">Reviewed</option>" +
            "<option value='Resolved'" + (entry.status === "Resolved" ? " selected" : "") + ">Resolved</option>" +
          "</select>" +
        "</td>" +
        "<td><button type='button' class='btn-danger btn-small' onclick='deleteFeedback(" + entry.id + ")'>Delete</button></td>" +
      "</tr>";
  }
  html += "</tbody></table>";
  document.getElementById("admin-fb-table-wrap").innerHTML = html;
}

// =========================================================
// 6. POLL MANAGEMENT
// =========================================================
function renderAdminPolls() {
  var data = getData();
  var poll = data.poll;

  var totalVotes = 0;
  var maxVotes = -1;
  for (var i = 0; i < poll.options.length; i++) {
    var v = Number(poll.options[i].votes) || 0;
    totalVotes += v;
    if (v > maxVotes) maxVotes = v;
  }

  var statsHtml = "<p><strong>" + escapeHtml(poll.question) + "</strong></p>";
  statsHtml += "<p class='small-note'>Poll ID: " + escapeHtml(poll.id) + " &bull; Created: " + escapeHtml(poll.createdDate || "—") + " &bull; Total Votes: <strong>" + totalVotes + "</strong></p>";

  for (var j = 0; j < poll.options.length; j++) {
    var opt = poll.options[j];
    var votes = Number(opt.votes) || 0;
    var pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
    var isLeader = (votes === maxVotes && totalVotes > 0);
    statsHtml +=
      "<div class='bar-row'>" +
        "<div class='bar-label'><span>" + escapeHtml(opt.label) + (isLeader ? " <span class='badge badge-special'>Most Preferred</span>" : "") + "</span><strong>" + votes + " votes (" + pct + "%)</strong></div>" +
        "<div class='bar-track'><div class='bar-fill" + (isLeader ? " bar-fill-green" : "") + "' style='width:" + pct + "%;'></div></div>" +
      "</div>";
  }
  document.getElementById("admin-active-poll-stats").innerHTML = statsHtml;

  // Editable question and options
  document.getElementById("edit-poll-question").value = poll.question;
  var editHtml = "";
  for (var k = 0; k < poll.options.length; k++) {
    var o = poll.options[k];
    editHtml +=
      "<div class='poll-option-item'>" +
        "<input type='text' class='edit-poll-opt-input' data-opt-id='" + escapeHtml(o.id) + "' value='" + escapeHtml(o.label) + "'>" +
        "<span class='small-note' style='min-width:70px;'>" + (Number(o.votes) || 0) + " votes</span>" +
        "<button type='button' class='btn-danger btn-small' onclick=\"removePollOption('" + escapeHtml(o.id) + "')\">Remove</button>" +
      "</div>";
  }
  document.getElementById("edit-poll-options-container").innerHTML = editHtml;

  // Poll history
  var histEl = document.getElementById("poll-history-box");
  if (!data.pollHistory || data.pollHistory.length === 0) {
    histEl.innerHTML = "<p class='small-note'>No archived polls yet. Previous polls appear here when you launch a new one.</p>";
  } else {
    var hHtml = "";
    for (var h = data.pollHistory.length - 1; h >= 0; h--) {
      var hp = data.pollHistory[h];
      var hTotal = 0;
      var winner = null;
      for (var ho = 0; ho < hp.options.length; ho++) {
        var hv = Number(hp.options[ho].votes) || 0;
        hTotal += hv;
        if (!winner || hv > winner.votes) winner = hp.options[ho];
      }
      hHtml +=
        "<div style='border-bottom:1px solid #5c8080; padding:8px 0;'>" +
          "<strong>" + escapeHtml(hp.question) + "</strong><br>" +
          "<span class='small-note'>Created: " + escapeHtml(hp.createdDate || "—") + " &bull; Total votes: " + hTotal + " &bull; Winner: " + (winner ? escapeHtml(winner.label) + " (" + winner.votes + ")" : "—") + "</span>" +
        "</div>";
    }
    histEl.innerHTML = hHtml;
  }
}

function removePollOption(optId) {
  var data = getData();
  if (data.poll.options.length <= 2) {
    showAdminMsg("admin-poll-msg", "A poll should keep at least 2 options.", true);
    return;
  }
  data.poll.options = data.poll.options.filter(function(o) { return o.id !== optId; });
  saveData(data);
  renderAdminPolls();
  renderAdminStats();
  showAdminMsg("admin-poll-msg", "Poll option removed.", false);
}

// =========================================================
// 7. INITIALIZE EVENTS
// =========================================================
document.addEventListener("DOMContentLoaded", function() {
  applySavedTheme();
  document.getElementById("theme-toggle-btn").addEventListener("click", toggleTheme);

  // Login form handler
  document.getElementById("admin-login-form").addEventListener("submit", function(event) {
    event.preventDefault();
    var email = document.getElementById("admin-email").value.trim().toLowerCase();
    var password = document.getElementById("admin-password").value;

    if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      } catch (err) {
        // Ignore storage errors
      }
      document.getElementById("login-error-msg").className = "msg-box msg-error";
      updateAuthUI();
    } else {
      showAdminMsg("login-error-msg", "Invalid email or password. Use admin@snvh.kgp / hallbite123.", true);
    }
  });

  // Logout button
  document.getElementById("admin-logout-btn").addEventListener("click", function() {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (err) {
      // Ignore storage errors
    }
    updateAuthUI();
  });

  // Admin nav buttons
  var navButtons = document.querySelectorAll("#admin-app-section .nav-btn");
  for (var i = 0; i < navButtons.length; i++) {
    navButtons[i].addEventListener("click", function() {
      switchAdminTab(this.getAttribute("data-admin-tab"));
    });
  }

  // Reset sample data button
  document.getElementById("reset-sample-btn").addEventListener("click", function() {
    if (!confirm("Reset all dishes, ratings, feedback, and polls back to the original SNVH sample data?")) return;
    resetAllData();
    renderAdminStats();
    renderAdminMenu();
    renderAdminFeedback();
    renderAdminPolls();
    alert("All sample data has been reset.");
  });

  // Dish add/edit form submit
  document.getElementById("dish-form").addEventListener("submit", function(event) {
    event.preventDefault();
    var data = getData();
    var editId = document.getElementById("edit-dish-id").value;
    var name = document.getElementById("dish-name").value.trim();
    var customUrl = document.getElementById("dish-image-url").value.trim();
    var presetKey = document.getElementById("dish-preset-img").value;
    var imageUrl = customUrl ? customUrl : getPresetImageUrl(presetKey, name.slice(0, 18));

    var dishObj = {
      day: document.getElementById("dish-day").value,
      meal: document.getElementById("dish-meal").value,
      name: name,
      category: document.getElementById("dish-category").value,
      serving: document.getElementById("dish-serving").value.trim() || "1 standard serving",
      desc: document.getElementById("dish-desc").value.trim(),
      image: imageUrl,
      calories: Number(document.getElementById("dish-calories").value) || 0,
      protein: Number(document.getElementById("dish-protein").value) || 0,
      carbs: Number(document.getElementById("dish-carbs").value) || 0,
      fat: Number(document.getElementById("dish-fat").value) || 0,
      fiber: Number(document.getElementById("dish-fiber").value) || 0,
      isSpecial: document.getElementById("dish-special").checked,
      isHighlight: document.getElementById("dish-highlight").checked
    };

    if (editId) {
      var idNum = Number(editId);
      for (var i = 0; i < data.menu.length; i++) {
        if (data.menu[i].id === idNum) {
          dishObj.id = idNum;
          dishObj.ratings = data.menu[i].ratings || [];
          // Keep existing SVG illustration if admin didn't supply a new custom URL
          if (!customUrl && data.menu[i].image && data.menu[i].image.indexOf("data:image/") === 0) {
            dishObj.image = data.menu[i].image;
          }
          data.menu[i] = dishObj;
          break;
        }
      }
      saveData(data);
      resetDishForm();
      renderAdminMenu();
      renderAdminStats();
      showAdminMsg("admin-menu-msg", "Dish updated! Refresh Student Portal to see changes.", false);
    } else {
      dishObj.id = Date.now();
      dishObj.ratings = [];
      data.menu.push(dishObj);
      saveData(data);
      resetDishForm();
      renderAdminMenu();
      renderAdminStats();
      showAdminMsg("admin-menu-msg", "New dish added to the weekly menu!", false);
    }
  });

  document.getElementById("dish-cancel-btn").addEventListener("click", resetDishForm);
  document.getElementById("admin-menu-day-filter").addEventListener("change", renderAdminMenu);

  // Feedback filter
  document.getElementById("admin-fb-filter").addEventListener("change", renderAdminFeedback);

  // Poll edits
  document.getElementById("save-poll-edits-btn").addEventListener("click", function() {
    var data = getData();
    var newQ = document.getElementById("edit-poll-question").value.trim();
    if (!newQ) {
      showAdminMsg("admin-poll-msg", "Poll question cannot be empty.", true);
      return;
    }
    data.poll.question = newQ;
    var inputs = document.querySelectorAll(".edit-poll-opt-input");
    for (var i = 0; i < inputs.length; i++) {
      var oid = inputs[i].getAttribute("data-opt-id");
      var val = inputs[i].value.trim();
      if (!val) continue;
      for (var j = 0; j < data.poll.options.length; j++) {
        if (data.poll.options[j].id === oid) {
          data.poll.options[j].label = val;
          break;
        }
      }
    }
    saveData(data);
    renderAdminPolls();
    renderAdminStats();
    showAdminMsg("admin-poll-msg", "Active poll updated!", false);
  });

  // Add new option to active poll
  document.getElementById("add-poll-option-btn").addEventListener("click", function() {
    var val = document.getElementById("add-poll-option-input").value.trim();
    if (!val) {
      showAdminMsg("admin-poll-msg", "Please enter an option name before clicking + Add Option.", true);
      return;
    }
    var data = getData();
    data.poll.options.push({ id: "opt-" + Date.now(), label: val, votes: 0 });
    saveData(data);
    document.getElementById("add-poll-option-input").value = "";
    renderAdminPolls();
    renderAdminStats();
    showAdminMsg("admin-poll-msg", "New option added to active poll!", false);
  });

  // Reset votes on active poll
  document.getElementById("reset-poll-votes-btn").addEventListener("click", function() {
    if (!confirm("Reset all votes on the current poll to zero and unlock voting again?")) return;
    var data = getData();
    for (var i = 0; i < data.poll.options.length; i++) {
      data.poll.options[i].votes = 0;
    }
    data.votedPollIds = data.votedPollIds.filter(function(id) { return id !== data.poll.id; });
    saveData(data);
    renderAdminPolls();
    renderAdminStats();
    showAdminMsg("admin-poll-msg", "Votes reset to 0.", false);
  });

  // Launch brand new poll
  document.getElementById("new-poll-form").addEventListener("submit", function(event) {
    event.preventDefault();
    var q = document.getElementById("new-poll-question").value.trim();
    var rawLines = document.getElementById("new-poll-options").value.split("\n");
    var options = [];
    for (var i = 0; i < rawLines.length; i++) {
      var trimmed = rawLines[i].trim();
      if (trimmed) {
        options.push({ id: "opt-" + Date.now() + "-" + i, label: trimmed, votes: 0 });
      }
    }

    if (!q || options.length < 2) {
      showAdminMsg("new-poll-msg", "Please enter a question and at least 2 options (one per line).", true);
      return;
    }

    var data = getData();
    data.pollHistory.push(cloneData(data.poll));
    data.poll = {
      id: "poll-" + Date.now(),
      question: q,
      createdDate: new Date().toISOString().slice(0, 10),
      options: options
    };
    saveData(data);

    document.getElementById("new-poll-question").value = "";
    document.getElementById("new-poll-options").value = "";
    renderAdminPolls();
    renderAdminStats();
    showAdminMsg("new-poll-msg", "New poll launched! Students can now vote on it in the Community tab.", false);
  });

  updateAuthUI();
});
