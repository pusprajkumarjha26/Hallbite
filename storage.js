// storage.js — Shared data store for HallBite (Student Portal + Admin Dashboard)
const STORAGE_KEY = "hallbite_snvh_v1";

// Generates a lightweight, zero-broken-link food placeholder image (swap with real URLs anytime)
function foodImg(label, bgHex) {
  const safeHex = bgHex.replace("#", "%23");
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="100%" height="100%" fill="${safeHex}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="600" font-size="22" fill="%23ffffff">${encodeURIComponent(label)}</text></svg>`;
}

const DEFAULT_DATA = {
  hallName: "SNVH Hall, IIT Kharagpur",
  menu: [
    // MONDAY
    { id: 1, day: "Monday", meal: "Breakfast", name: "Aloo Paratha & Curd", category: "Veg", isSpecial: false, ratings: [4, 5, 4], image: foodImg("Aloo Paratha", "#d97706"), desc: "Hot stuffed potato paratha served with fresh curd and mango pickle." },
    { id: 2, day: "Monday", meal: "Lunch", name: "Rajma Chawal & Jeera Aloo", category: "Veg", isSpecial: false, ratings: [4, 5, 5], image: foodImg("Rajma Chawal", "#b45309"), desc: "Slow-cooked Punjabi rajma with steamed basmati rice and jeera aloo." },
    { id: 3, day: "Monday", meal: "Snacks", name: "Samosa & Masala Chai", category: "Veg", isSpecial: false, ratings: [5, 4, 5], image: foodImg("Samosa & Chai", "#ea580c"), desc: "Crispy potato samosa paired with tamarind chutney and hot ginger tea." },
    { id: 4, day: "Monday", meal: "Dinner", name: "Paneer Butter Masala & Naan", category: "Special", isSpecial: true, ratings: [5, 5, 4], image: foodImg("Paneer Butter Masala", "#dc2626"), desc: "Rich tomato-cashew gravy with soft paneer cubes and butter naan." },

    // TUESDAY
    { id: 5, day: "Tuesday", meal: "Breakfast", name: "Masala Dosa & Sambar", category: "Veg", isSpecial: false, ratings: [5, 4, 5], image: foodImg("Masala Dosa", "#ca8a04"), desc: "Golden crispy dosa with spiced potato filling and coconut chutney." },
    { id: 6, day: "Tuesday", meal: "Lunch", name: "Kadhi Pakora & Rice", category: "Veg", isSpecial: false, ratings: [3, 4, 4], image: foodImg("Kadhi Pakora", "#a16207"), desc: "Tangy spiced gram-flour curry with crispy onion pakoras and rice." },
    { id: 7, day: "Tuesday", meal: "Snacks", name: "Red Sauce Pasta", category: "Special", isSpecial: true, ratings: [5, 4, 5], image: foodImg("Red Sauce Pasta", "#e11d48"), desc: "Penne tossed in tangy tomato-garlic herb sauce with bell peppers." },
    { id: 8, day: "Tuesday", meal: "Dinner", name: "Egg Curry & Tawa Roti", category: "Non-Veg", isSpecial: false, ratings: [4, 4, 3], image: foodImg("Egg Curry", "#9a3412"), desc: "Boiled eggs simmered in homestyle onion-tomato masala with rotis." },

    // WEDNESDAY
    { id: 9, day: "Wednesday", meal: "Breakfast", name: "Indori Poha & Jalebi", category: "Dessert", isSpecial: false, ratings: [4, 5, 4], image: foodImg("Poha & Jalebi", "#f59e0b"), desc: "Fluffy lemon-peanut poha paired with warm crispy jalebi." },
    { id: 10, day: "Wednesday", meal: "Lunch", name: "Dal Tadka & Aloo Gobhi", category: "Veg", isSpecial: false, ratings: [3, 4, 3], image: foodImg("Dal Tadka", "#65a30d"), desc: "Yellow arhar dal tempered with garlic ghee alongside dry aloo gobhi." },
    { id: 11, day: "Wednesday", meal: "Snacks", name: "Bread Pakora & Coffee", category: "Veg", isSpecial: false, ratings: [4, 3, 4], image: foodImg("Bread Pakora", "#d97706"), desc: "Spiced potato-stuffed bread pakora with mint chutney and hot coffee." },
    { id: 12, day: "Wednesday", meal: "Dinner", name: "Chicken Curry & Gulab Jamun", category: "Non-Veg", isSpecial: true, ratings: [5, 5, 5], image: foodImg("Chicken Curry", "#991b1b"), desc: "Mid-week special chicken curry served with jeera rice and warm gulab jamun." },

    // THURSDAY
    { id: 13, day: "Thursday", meal: "Breakfast", name: "Idli, Medu Vada & Sambar", category: "Veg", isSpecial: false, ratings: [4, 4, 5], image: foodImg("Idli & Vada", "#0d9488"), desc: "Soft steamed idlis and crispy vadas with hot drumstick sambar." },
    { id: 14, day: "Thursday", meal: "Lunch", name: "Chole Bhature & Sweet Lassi", category: "Special", isSpecial: true, ratings: [5, 5, 5], image: foodImg("Chole Bhature", "#b91c1c"), desc: "Spiced Amritsari chole with fluffy bhature, pickled onions, and lassi." },
    { id: 15, day: "Thursday", meal: "Snacks", name: "Veg Hakka Chowmein", category: "Veg", isSpecial: false, ratings: [4, 4, 5], image: foodImg("Veg Chowmein", "#c2410c"), desc: "Wok-tossed noodles with crunchy cabbage, carrots, and chili sauce." },
    { id: 16, day: "Thursday", meal: "Dinner", name: "Dal Makhani & Rice Kheer", category: "Dessert", isSpecial: false, ratings: [5, 4, 5], image: foodImg("Dal Makhani", "#7c2d12"), desc: "Creamy slow-simmered black lentils with cardamom-almond rice kheer." },

    // FRIDAY
    { id: 17, day: "Friday", meal: "Breakfast", name: "Pav Bhaji & Boiled Eggs", category: "Veg", isSpecial: false, ratings: [5, 4, 5], image: foodImg("Pav Bhaji", "#dc2626"), desc: "Toasted buttered pav served with spiced mashed vegetable bhaji." },
    { id: 18, day: "Friday", meal: "Lunch", name: "Bengali Fish Curry & Rice", category: "Non-Veg", isSpecial: false, ratings: [4, 5, 4], image: foodImg("Fish Curry", "#0369a1"), desc: "Traditional mustard-tomato rohu fish curry with steamed rice." },
    { id: 19, day: "Friday", meal: "Snacks", name: "Aloo Tikki Chaat", category: "Veg", isSpecial: false, ratings: [5, 4, 5], image: foodImg("Aloo Tikki Chaat", "#ea580c"), desc: "Crisp spiced potato patties topped with curd, sev, and chutneys." },
    { id: 20, day: "Friday", meal: "Dinner", name: "Kadhai Paneer & Rasgulla", category: "Dessert", isSpecial: true, ratings: [5, 5, 4], image: foodImg("Kadhai Paneer", "#be123c"), desc: "Aromatic bell-pepper paneer gravy paired with spongy white rasgullas." },

    // SATURDAY
    { id: 21, day: "Saturday", meal: "Breakfast", name: "Chole Kulche", category: "Veg", isSpecial: false, ratings: [4, 4, 4], image: foodImg("Chole Kulche", "#a16207"), desc: "Soft buttered kulchas with tangy chickpea masala and green chilies." },
    { id: 22, day: "Saturday", meal: "Lunch", name: "Moong Khichdi & Begun Bhaja", category: "Veg", isSpecial: false, ratings: [4, 3, 4], image: foodImg("Khichdi & Bhaja", "#ca8a04"), desc: "Comforting ghee moong dal khichdi with fried brinjal, papad, and curd." },
    { id: 23, day: "Saturday", meal: "Snacks", name: "Masala Maggi & Cold Coffee", category: "Special", isSpecial: true, ratings: [5, 5, 5], image: foodImg("Maggi & Coffee", "#92400e"), desc: "Hostel favourite veggie masala Maggi served with chilled coffee." },
    { id: 24, day: "Saturday", meal: "Dinner", name: "Malai Kofta & Jeera Rice", category: "Veg", isSpecial: false, ratings: [4, 4, 5], image: foodImg("Malai Kofta", "#b45309"), desc: "Melt-in-mouth paneer-potato koftas in mild cashew gravy." },

    // SUNDAY
    { id: 25, day: "Sunday", meal: "Breakfast", name: "Poori Sabzi & Suji Halwa", category: "Dessert", isSpecial: true, ratings: [5, 5, 5], image: foodImg("Poori & Halwa", "#d97706"), desc: "Sunday morning poori, spiced aloo sabzi, and ghee-roasted suji halwa." },
    { id: 26, day: "Sunday", meal: "Lunch", name: "Chicken Dum Biryani & Raita", category: "Non-Veg", isSpecial: true, ratings: [5, 5, 5], image: foodImg("Chicken Biryani", "#991b1b"), desc: "Fragrant saffron basmati biryani layered with tender spiced chicken." },
    { id: 27, day: "Sunday", meal: "Snacks", name: "Cheese Grilled Sandwich", category: "Veg", isSpecial: false, ratings: [4, 4, 4], image: foodImg("Grilled Sandwich", "#15803d"), desc: "Crispy toasted vegetable and melted cheese sandwich with ketchup." },
    { id: 28, day: "Sunday", meal: "Dinner", name: "Butter Chicken & Ice Cream", category: "Non-Veg", isSpecial: true, ratings: [5, 5, 4], image: foodImg("Butter Chicken", "#be123c"), desc: "Sunday feast with creamy butter chicken, naan, and vanilla ice cream." }
  ],
  polls: [
    {
      id: 1,
      question: "Which Sunday Dinner Special do you want next week?",
      options: [
        { text: "Hyderabadi Dum Biryani", votes: 18 },
        { text: "Chole Bhature & Lassi", votes: 11 },
        { text: "White Sauce Pasta & Garlic Bread", votes: 14 }
      ],
      voted: false
    }
  ],
  feedback: [
    {
      id: 1,
      category: "Food Quality",
      message: "Sunday Chicken Biryani was awesome! Please serve the raita chilled.",
      status: "Reviewed",
      date: "2026-12-12"
    },
    {
      id: 2,
      category: "Variety",
      message: "Could we add Sprouts or Boiled Corn as an option during weekday breakfast?",
      status: "Pending",
      date: "2026-12-13"
    }
  ],
  favourites: [4, 26]
};

// Read data from localStorage (automatically seeds DEFAULT_DATA on first visit)
function getData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    saveData(DEFAULT_DATA);
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
  return JSON.parse(saved);
}

// Save updated data object back to localStorage
function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Helper: calculate average 1-5 star rating for any dish
function getAverageRating(ratings) {
  if (!ratings || ratings.length === 0) return 0;
  const total = ratings.reduce((sum, r) => sum + r, 0);
  return Number((total / ratings.length).toFixed(1));
}

// Helper: get current day name (Monday..Sunday)
function getTodayName() {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[new Date().getDay()];
}
