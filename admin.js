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

function adminLogin(event) {
  event.preventDefault();

  let email = document.getElementById('adminEmail').value.trim().toLowerCase();
  let pass = document.getElementById('adminPassword').value.trim();
  let msg = document.getElementById('loginMsg');

  if (email === adminUser.email && pass === adminUser.password) {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    document.getElementById('logoutBtn').style.display = '';
    msg.textContent = '';
    renderAdmin();
  } else {
    msg.textContent = 'Invalid email or password.';
  }
}

function adminLogout() {
  document.getElementById('adminPanel').style.display = 'none';
  document.getElementById('loginSection').style.display = 'block';
  document.getElementById('logoutBtn').style.display = 'none';
  document.getElementById('adminEmail').value = '';
  document.getElementById('adminPassword').value = '';
}

function renderAdmin() {
  document.getElementById('statDishes').textContent = menuData.length;
  document.getElementById('statFeedback').textContent = feedbackData.length;

  let totalVotes = 0;
  for (let i = 0; i < pollData.length; i++) {
    totalVotes = totalVotes + pollData[i].votes;
  }
  document.getElementById('statVotes').textContent = totalVotes;

  document.getElementById('adminMenuTable').innerHTML = makeTable(menuData);
  document.getElementById('adminFeedbackTable').innerHTML = makeTable(feedbackData);
}

function addDish(event) {
  event.preventDefault();

  let item = {
    day: document.getElementById('newDay').value,
    meal: document.getElementById('newMeal').value,
    category: document.getElementById('newCategory').value,
    dish: document.getElementById('newDish').value.trim(),
    cal: Number(document.getElementById('newCal').value),
    protein: Number(document.getElementById('newProtein').value),
    carbs: Number(document.getElementById('newCarbs').value),
    fat: Number(document.getElementById('newFat').value)
  };

  menuData.push(item);
  renderAdmin();
  document.getElementById('newDish').value = '';
  document.getElementById('newCal').value = '';
  document.getElementById('newProtein').value = '';
  document.getElementById('newCarbs').value = '';
  document.getElementById('newFat').value = '';
  document.getElementById('addDishMsg').textContent = 'Dish added in memory (TODO: save to localStorage and keep day rows grouped).';
}
