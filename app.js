let query1 = '';
let hasVoted = false;


function getActiveMenu() {
  if (query1 === '') {
    return menuData;
  }

  let filtered = [];
  for (let i = 0; i < menuData.length; i++) {
    if (menuData[i].category.toLowerCase() === query1.toLowerCase()) {
      filtered.push(menuData[i]);
    }
  }
  return filtered;
}

function toggleVeg() {
  let btn = document.getElementById('vegToggle');

  if (query1 === '') {
    query1 = 'Veg';
    btn.textContent = 'Veg Only: ON';
    btn.classList.add('vegOn');
  } else {
    query1 = '';
    btn.textContent = 'Veg Only: OFF';
    btn.classList.remove('vegOn');
  }

  searchMenu();
  renderHome();
  renderRatings();
}

function searchTab(tabID) {
  let page = document.querySelectorAll('.pageSelection');
  for (let i = 0; i < page.length; i++) {
    page[i].style.display = 'none';
  }
  document.getElementById(tabID).style.display = 'block';
}


function makeTable(list) {
  if (list.length === 0) {
    return '';
  }

  let html = '<thead><tr>';
  let columns = Object.keys(list[0]);

  for (let i = 0; i < columns.length; i++) {
    html += '<th>' + columns[i] + '</th>';
  }
  html += '</tr></thead><tbody>';

  for (let i = 0; i < list.length; i++) {
    let r = list[i];
    html += '<tr>';

    for (let j = 0; j < columns.length; j++) {
      let key = columns[j];

      if (key === 'day') {
        if (i === 0 || list[i - 1].day !== r.day) {
          let span = 1;
          while (i + span < list.length && list[i + span].day === r.day) {
            span++;
          }
          html += '<td rowspan="' + span + '">' + r.day + '</td>';
        }
      } else {
        html += '<td>' + r[key] + '</td>';
      }
    }

    html += '</tr>';
  }

  html += '</tbody>';
  return html;
}

function searchMenu() {
  let query = document.getElementById('searchBar').value.toLowerCase().trim();
  let items = getActiveMenu();
  let matches = [];

  for (let i = 0; i < items.length; i++) {
    let row = items[i];
    let columns = Object.keys(row);
    let f = false;

    for (let j = 0; j < columns.length; j++) {
      let key = columns[j];
      let cellText = String(row[key]).toLowerCase();

     
      if (key === 'category' && query === 'veg') {
        if (cellText === 'veg') {
          f = true;
          break;
        }
      } else if (cellText.includes(query)) {
        f = true;
        break;
      }
    }

    if (f) {
      matches.push(row);
    }
  }

  let table = document.getElementById('menuTable');
  let msg = document.getElementById('noresult');

  if (matches.length === 0) {
    table.style.display = 'none';
    msg.style.display = 'block';
  } else {
    table.style.display = '';
    msg.style.display = 'none';
    table.innerHTML = makeTable(matches);
  }
}

function renderHome() {
  let items = getActiveMenu();
  document.getElementById('totalDishes').textContent = items.length;

  let specialText = 'None under current filter';
  for (let i = 0; i < items.length; i++) {
    if (items[i].day === 'Sunday' && items[i].meal === 'Lunch') {
      if (specialText === 'None under current filter') {
        specialText = items[i].dish;
      } else {
        specialText += ', ' + items[i].dish;
      }
    }
  }
  document.getElementById('sundaySpecial').textContent = specialText;

  let leader = pollData[0];
  for (let i = 1; i < pollData.length; i++) {
    if (pollData[i].votes > leader.votes) {
      leader = pollData[i];
    }
  }
  document.getElementById('pollLeader').textContent = leader.option + ' (' + leader.votes + ' votes)';
}

function renderRatings() {
  let html = '<thead><tr><th>Dish</th><th>Category</th><th>Average</th><th>Votes</th><th>Rate (1-5)</th></tr></thead><tbody>';
  let bestName = '-';
  let bestAvg = 0;

  for (let i = 0; i < ratingsData.length; i++) {
    let r = ratingsData[i];
    if (query1 === 'Veg' && r.category !== 'Veg') {
      continue;
    }

    let avg = 0;
    if (r.count > 0) {
      avg = r.total / r.count;
    }

    if (avg > bestAvg) {
      bestAvg = avg;
      bestName = r.dish + ' (' + avg.toFixed(1) + '/5)';
    }

    html += '<tr>';
    html += '<td>' + r.dish + '</td>';
    html += '<td>' + r.category + '</td>';
    html += '<td>' + avg.toFixed(1) + ' / 5</td>';
    html += '<td>' + r.count + '</td>';
    html += '<td>';
    for (let s = 1; s <= 5; s++) {
      html += '<button type="button" class="rateBtn" onclick="rateDish(' + i + ', ' + s + ')">' + s + '</button> ';
    }
    html += '</td></tr>';
  }

  html += '</tbody>';
  document.getElementById('ratingTable').innerHTML = html;
  document.getElementById('bestDish').textContent = bestName;
}

function rateDish(index, stars) {
  ratingsData[index].total = ratingsData[index].total + stars;
  ratingsData[index].count = ratingsData[index].count + 1;
  document.getElementById('ratingMsg').textContent = 'Rated ' + ratingsData[index].dish + ': ' + stars + '/5.';
  renderRatings();
}

function renderPoll() {
  document.getElementById('pollQuestionText').textContent = pollQuestion;

  let totalVotes = 0;
  let leader = pollData[0];
  for (let i = 0; i < pollData.length; i++) {
    totalVotes = totalVotes + pollData[i].votes;
    if (pollData[i].votes > leader.votes) {
      leader = pollData[i];
    }
  }

  let html = '';
  for (let i = 0; i < pollData.length; i++) {
    let pct = 0;
    if (totalVotes > 0) {
      pct = (pollData[i].votes / totalVotes) * 100;
    }

    html += '<div class="pollRow">';
    html += '<p>' + pollData[i].option + ' — ' + pollData[i].votes + ' votes (' + pct.toFixed(0) + '%)</p>';
    html += '<div class="barTrack"><div class="barFill" style="width: ' + pct.toFixed(0) + '%;"></div></div>';
    if (!hasVoted) {
      html += '<button type="button" onclick="votePoll(' + i + ')">Vote</button>';
    }
    html += '</div>';
  }

  document.getElementById('pollBox').innerHTML = html;
  document.getElementById('pollLeaderBoard').textContent = leader.option + ' (' + leader.votes + ' votes)';
  renderHome();
}

function votePoll(index) {
  if (hasVoted) {
    return;
  }
  pollData[index].votes = pollData[index].votes + 1;
  hasVoted = true;
  document.getElementById('pollMsg').textContent = 'Vote counted for ' + pollData[index].option + '!';
  renderPoll();
}

function submitFeedback(event) {
  event.preventDefault();

  let cat = document.getElementById('fbCategory').value;
  let dish = document.getElementById('fbDish').value.trim();
  let text = document.getElementById('fbText').value.trim();
  let msg = document.getElementById('fbMsg');

  if (text === '') {
    msg.textContent = 'Please write your feedback before submitting.';
    return;
  }
  if (dish === '') {
    dish = '-';
  }

  feedbackData.push({ category: cat, dish: dish, message: text, status: 'Pending' });

  // Note: for real users in production, render user text with textContent instead of innerHTML
  document.getElementById('feedbackTable').innerHTML = makeTable(feedbackData);
  document.getElementById('fbDish').value = '';
  document.getElementById('fbText').value = '';
  msg.textContent = 'Anonymous feedback submitted (saved in memory until refresh).';
}
searchMenu();
renderHome();
renderRatings();
renderPoll();
document.getElementById('feedbackTable').innerHTML = makeTable(feedbackData);
searchTab('home');
