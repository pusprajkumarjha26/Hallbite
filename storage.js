// Starter dataset (34 SNVH menu rows)
let menuData = [
  // Sunday
  { day: 'Sunday', meal: 'Breakfast', category: 'Veg', dish: 'Chole Kulche', cal: 430, protein: 14, carbs: 66, fat: 11 },
  { day: 'Sunday', meal: 'Lunch', category: 'Veg', dish: 'Veg Dum Biryani', cal: 570, protein: 14, carbs: 88, fat: 18 },
  { day: 'Sunday', meal: 'Lunch', category: 'Non-Veg', dish: 'Chicken Dum Biryani', cal: 740, protein: 32, carbs: 86, fat: 26 },
  { day: 'Sunday', meal: 'Snacks', category: 'Veg', dish: 'Red Sauce Pasta', cal: 350, protein: 9, carbs: 52, fat: 11 },
  { day: 'Sunday', meal: 'Dinner', category: 'Veg', dish: 'Shahi Paneer & Rasmalai', cal: 690, protein: 21, carbs: 78, fat: 30 },

  // Monday
  { day: 'Monday', meal: 'Breakfast', category: 'Veg', dish: 'Bread Butter & Milk', cal: 320, protein: 10, carbs: 42, fat: 12 },
  { day: 'Monday', meal: 'Lunch', category: 'Veg', dish: 'Rajma Chawal', cal: 540, protein: 18, carbs: 82, fat: 12 },
  { day: 'Monday', meal: 'Snacks', category: 'Veg', dish: 'Hotdog', cal: 290, protein: 9, carbs: 34, fat: 13 },
  { day: 'Monday', meal: 'Dinner', category: 'Veg', dish: 'Dal Rice', cal: 480, protein: 14, carbs: 76, fat: 10 },

  // Tuesday
  { day: 'Tuesday', meal: 'Breakfast', category: 'Veg', dish: 'Masala Dosa', cal: 390, protein: 9, carbs: 62, fat: 11 },
  { day: 'Tuesday', meal: 'Lunch', category: 'Veg', dish: 'Chole Bhature', cal: 680, protein: 17, carbs: 85, fat: 27 },
  { day: 'Tuesday', meal: 'Snacks', category: 'Veg', dish: 'White Sauce Pasta', cal: 340, protein: 10, carbs: 46, fat: 13 },
  { day: 'Tuesday', meal: 'Dinner', category: 'Veg', dish: 'Soya Curry & Rice', cal: 490, protein: 22, carbs: 68, fat: 14 },
  { day: 'Tuesday', meal: 'Dinner', category: 'Non-Veg', dish: 'Egg Curry & Rice', cal: 560, protein: 24, carbs: 64, fat: 21 },

  // Wednesday
  { day: 'Wednesday', meal: 'Breakfast', category: 'Veg', dish: 'Poha & Jalebi', cal: 370, protein: 7, carbs: 64, fat: 9 },
  { day: 'Wednesday', meal: 'Lunch', category: 'Veg', dish: 'Kadhi Pakora & Rice', cal: 490, protein: 14, carbs: 70, fat: 16 },
  { day: 'Wednesday', meal: 'Snacks', category: 'Veg', dish: 'Veg Maggi & Tea', cal: 310, protein: 7, carbs: 44, fat: 11 },
  { day: 'Wednesday', meal: 'Dinner', category: 'Veg', dish: 'Paneer Butter Masala & Naan', cal: 620, protein: 21, carbs: 66, fat: 30 },
  { day: 'Wednesday', meal: 'Dinner', category: 'Non-Veg', dish: 'Butter Chicken & Naan', cal: 710, protein: 34, carbs: 62, fat: 32 },

  // Thursday
  { day: 'Thursday', meal: 'Breakfast', category: 'Veg', dish: 'Idli Vada & Sambar', cal: 350, protein: 11, carbs: 58, fat: 7 },
  { day: 'Thursday', meal: 'Lunch', category: 'Veg', dish: 'Dal Makhani & Rice', cal: 530, protein: 18, carbs: 74, fat: 16 },
  { day: 'Thursday', meal: 'Snacks', category: 'Veg', dish: 'Bread Pakora', cal: 290, protein: 7, carbs: 35, fat: 14 },
  { day: 'Thursday', meal: 'Dinner', category: 'Veg', dish: 'Veg Pulao & Gulab Jamun', cal: 610, protein: 12, carbs: 92, fat: 20 },

  // Friday
  { day: 'Friday', meal: 'Breakfast', category: 'Veg', dish: 'Puri Sabzi', cal: 440, protein: 9, carbs: 60, fat: 18 },
  { day: 'Friday', meal: 'Lunch', category: 'Veg', dish: 'Mix Veg Curry & Rice', cal: 460, protein: 12, carbs: 72, fat: 14 },
  { day: 'Friday', meal: 'Lunch', category: 'Non-Veg', dish: 'Fish Curry & Rice', cal: 580, protein: 29, carbs: 68, fat: 19 },
  { day: 'Friday', meal: 'Snacks', category: 'Veg', dish: 'Pav Bhaji', cal: 380, protein: 9, carbs: 54, fat: 14 },
  { day: 'Friday', meal: 'Dinner', category: 'Veg', dish: 'Matar Paneer & Roti', cal: 550, protein: 20, carbs: 64, fat: 22 },

  // Saturday
  { day: 'Saturday', meal: 'Breakfast', category: 'Veg', dish: 'Veg Sandwich & Milk', cal: 350, protein: 11, carbs: 50, fat: 12 },
  { day: 'Saturday', meal: 'Breakfast', category: 'Non-Veg', dish: 'Omelette & Toast', cal: 410, protein: 21, carbs: 42, fat: 17 },
  { day: 'Saturday', meal: 'Lunch', category: 'Veg', dish: 'Veg Khichdi & Chokha', cal: 470, protein: 15, carbs: 72, fat: 12 },
  { day: 'Saturday', meal: 'Snacks', category: 'Veg', dish: 'Bhel Puri', cal: 240, protein: 6, carbs: 40, fat: 6 },
  { day: 'Saturday', meal: 'Dinner', category: 'Veg', dish: 'Chilli Paneer & Fried Rice', cal: 620, protein: 18, carbs: 78, fat: 26 },
  { day: 'Saturday', meal: 'Dinner', category: 'Non-Veg', dish: 'Chilli Chicken & Fried Rice', cal: 670, protein: 30, carbs: 76, fat: 24 }
];

// Starter ratings list for Food-O-Meter (TODO: include all 34 dishes)
let ratingsData = [
  { dish: 'Chole Kulche', category: 'Veg', total: 12, count: 3 },
  { dish: 'Chicken Dum Biryani', category: 'Non-Veg', total: 14, count: 3 },
  { dish: 'Rajma Chawal', category: 'Veg', total: 9, count: 2 },
  { dish: 'White Sauce Pasta', category: 'Veg', total: 13, count: 3 },
  { dish: 'Butter Chicken & Naan', category: 'Non-Veg', total: 10, count: 2 },
  { dish: 'Masala Dosa', category: 'Veg', total: 8, count: 2 }
];

// Starter weekly poll data
let pollQuestion = 'What should be next Sunday special lunch?';
let pollData = [
  { option: 'Chicken Dum Biryani', votes: 12 },
  { option: 'Shahi Paneer & Naan', votes: 9 },
  { option: 'Masala Dosa Thali', votes: 6 }
];

// Starter anonymous feedback list
let feedbackData = [
  { category: 'Food Quality', dish: 'Sunday Lunch', message: 'Biryani tasted really good this week.', status: 'Resolved' },
  { category: 'Variety', dish: 'Thursday Lunch', message: 'Please add salad with Kadhi Pakora.', status: 'Pending' }
];

// Demo-only admin login (public in browser JS — not real security)
let adminUser = {
  email: 'admin@snvh.kgp',
  password: 'hallbite123'
};
