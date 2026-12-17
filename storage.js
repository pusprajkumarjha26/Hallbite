// =========================================================
// storage.js — Shared data store for HallBite
// Used by BOTH index.html (Student Portal) and admin.html
// Stores everything in browser localStorage so both stay synced.
// =========================================================

const STORAGE_KEY = "hallbite_snvh_v2";
const THEME_KEY = "hallbite_theme_mode";
const ADMIN_SESSION_KEY = "hallbite_admin_logged_in";

const DAYS = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

const MEAL_ORDER = ["Breakfast", "Lunch", "Snacks", "Dinner"];

// Standard hostel mess timings (24-hour format minutes from midnight for easy math)
const MEAL_TIMINGS = [
  { meal: "Breakfast", label: "7:30 AM – 9:30 AM", startMin: 7 * 60 + 30, endMin: 9 * 60 + 30 },
  { meal: "Lunch",     label: "12:30 PM – 2:30 PM", startMin: 12 * 60 + 30, endMin: 14 * 60 + 30 },
  { meal: "Snacks",    label: "5:00 PM – 6:00 PM", startMin: 17 * 60, endMin: 18 * 60 },
  { meal: "Dinner",    label: "7:30 PM – 9:30 PM", startMin: 19 * 60 + 30, endMin: 21 * 60 + 30 }
];

const FOOD_CATEGORIES = ["Vegetarian", "Non-Vegetarian", "Special", "Dessert"];

const FEEDBACK_CATEGORIES = [
  "Food Quality",
  "Variety",
  "Hygiene",
  "Quantity / Service",
  "Timing",
  "Other"
];

// Demo admin login credentials (for frontend-only task demonstration)
const DEMO_ADMIN = {
  email: "admin@snvh.kgp",
  password: "hallbite123"
};

// Default daily nutrition reference targets (editable by students in NutriTrack)
const DEFAULT_NUTRITION_GOALS = {
  calories: 2200,
  protein: 80,
  carbs: 275,
  fat: 70,
  fiber: 30
};

// Simple beginner-friendly SVG food illustration generator (zero broken links!)
function makeFoodImage(label, bgHex, iconType) {
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200" viewBox="0 0 360 200">' +
    '<rect width="360" height="200" fill="' + bgHex + '"/>' +
    '<rect x="10" y="10" width="340" height="180" rx="8" fill="none" stroke="#faf2e4" stroke-width="2" stroke-opacity="0.45"/>';

  if (iconType === "bowl") {
    svg +=
      '<path d="M125 96 Q180 150 235 96 Z" fill="#faf2e4"/>' +
      '<ellipse cx="180" cy="96" rx="55" ry="12" fill="#ffa500"/>' +
      '<path d="M162 72 Q168 62 162 52" stroke="#faf2e4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M180 68 Q186 58 180 48" stroke="#faf2e4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M198 72 Q204 62 198 52" stroke="#faf2e4" stroke-width="4" fill="none" stroke-linecap="round"/>';
  } else if (iconType === "plate") {
    svg +=
      '<ellipse cx="180" cy="92" rx="64" ry="34" fill="#faf2e4"/>' +
      '<ellipse cx="180" cy="92" rx="46" ry="23" fill="#2f4f4f" fill-opacity="0.15"/>' +
      '<circle cx="164" cy="88" r="14" fill="#ffa500"/>' +
      '<circle cx="197" cy="90" r="11" fill="#4caf50"/>' +
      '<circle cx="180" cy="105" r="8" fill="#c0392b"/>';
  } else if (iconType === "cup") {
    svg +=
      '<rect x="150" y="72" width="56" height="48" rx="6" fill="#faf2e4"/>' +
      '<path d="M206 82 Q226 82 226 96 Q226 110 206 110" stroke="#faf2e4" stroke-width="7" fill="none"/>' +
      '<rect x="142" y="122" width="72" height="8" rx="4" fill="#ffa500"/>' +
      '<path d="M168 60 Q174 50 168 42" stroke="#faf2e4" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M188 60 Q194 50 188 42" stroke="#faf2e4" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  } else if (iconType === "dessert") {
    svg +=
      '<path d="M148 118 L212 118 L200 132 L160 132 Z" fill="#faf2e4"/>' +
      '<circle cx="180" cy="92" r="24" fill="#ffa500"/>' +
      '<circle cx="180" cy="64" r="7" fill="#e74c3c"/>' +
      '<path d="M158 98 Q180 120 202 98" stroke="#faf2e4" stroke-width="4" fill="none"/>';
  } else if (iconType === "pasta") {
    svg +=
      '<path d="M126 100 Q180 144 234 100 Z" fill="#faf2e4"/>' +
      '<path d="M140 94 Q158 76 176 94 Q194 76 218 94" stroke="#ffa500" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M148 84 Q170 68 190 84 Q202 74 212 86" stroke="#ffd27d" stroke-width="5" fill="none" stroke-linecap="round"/>';
  } else {
    svg +=
      '<circle cx="180" cy="90" r="38" fill="#faf2e4"/>' +
      '<circle cx="180" cy="90" r="28" fill="#ffa500"/>' +
      '<circle cx="170" cy="82" r="6" fill="#faf2e4"/>' +
      '<circle cx="192" cy="96" r="5" fill="#2f4f4f"/>';
  }

  svg +=
    '<text x="180" y="166" font-family="sans-serif" font-size="18" font-weight="bold" fill="#faf2e4" text-anchor="middle">' +
    label +
    '</text></svg>';

  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// Preset food images for the Admin Add/Edit Dish form
const IMAGE_PRESETS = [
  { key: "plate", label: "Indian Thali / Plate", url: makeFoodImage("SNVH Special", "#3b5f5f", "plate") },
  { key: "bowl", label: "Curry / Biryani Bowl", url: makeFoodImage("Hot Meal Bowl", "#7c4a1d", "bowl") },
  { key: "pasta", label: "Pasta / Noodles", url: makeFoodImage("Pasta & Noodles", "#5c4d2e", "pasta") },
  { key: "cup", label: "Snacks & Chai", url: makeFoodImage("Evening Snacks", "#6b3e26", "cup") },
  { key: "dessert", label: "Dessert / Sweet", url: makeFoodImage("Sweet Dessert", "#5e365f", "dessert") }
];

const DEFAULT_DATA = {
  hallName: "SNVH Hall, IIT Kharagpur",
  nutritionGoals: {
    calories: 2200,
    protein: 80,
    carbs: 275,
    fat: 70,
    fiber: 30
  },
  favourites: [8, 12, 27],
  votedPollIds: [],
  menu: [
    // MONDAY
    {
      id: 1, day: "Monday", meal: "Breakfast",
      name: "Indori Poha, Sprouts & Chai",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 large plate + 1 cup tea",
      desc: "Steamed flattened rice with peanuts, boiled moong sprouts, lemon, and ginger tea.",
      image: makeFoodImage("Poha & Sprouts", "#6e5225", "plate"),
      calories: 390, protein: 13, carbs: 58, fat: 12, fiber: 5,
      ratings: [4, 4, 5]
    },
    {
      id: 2, day: "Monday", meal: "Lunch",
      name: "Rajma Chawal, Mix Veg & Curd",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 bowl rajma, rice, veg & curd",
      desc: "Slow-cooked Punjabi kidney beans with steamed rice, seasonal sabzi, and fresh curd.",
      image: makeFoodImage("Rajma Chawal", "#7a3b20", "bowl"),
      calories: 580, protein: 20, carbs: 88, fat: 15, fiber: 11,
      ratings: [5, 4, 5, 4]
    },
    {
      id: 3, day: "Monday", meal: "Snacks",
      name: "Samosa & Masala Chai",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "2 samosas + 1 cup chai",
      desc: "Crispy spiced potato samosas with tamarind chutney and hot hostel masala chai.",
      image: makeFoodImage("Samosa & Chai", "#704214", "cup"),
      calories: 320, protein: 6, carbs: 42, fat: 14, fiber: 4,
      ratings: [5, 5, 4]
    },
    {
      id: 4, day: "Monday", meal: "Dinner",
      name: "Aloo Gobi, Dal Tadka & Phulka",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "3 rotis, dal & sabzi",
      desc: "Cauliflower-potato dry curry with yellow dal tadka and whole wheat phulkas.",
      image: makeFoodImage("Aloo Gobi & Dal", "#3d5e45", "plate"),
      calories: 520, protein: 16, carbs: 76, fat: 16, fiber: 9,
      ratings: [3, 4, 3]
    },
    {
      id: 5, day: "Monday", meal: "Dinner",
      name: "Warm Fruit Custard",
      category: "Dessert", isSpecial: false, isHighlight: false,
      serving: "1 dessert bowl",
      desc: "Creamy vanilla custard topped with chopped banana, apple, and pomegranate.",
      image: makeFoodImage("Fruit Custard", "#5f3c5c", "dessert"),
      calories: 210, protein: 5, carbs: 36, fat: 5, fiber: 2,
      ratings: [4, 5, 4]
    },

    // TUESDAY
    {
      id: 6, day: "Tuesday", meal: "Breakfast",
      name: "Idli, Medu Vada & Sambar",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "3 idlis, 1 vada & sambar",
      desc: "Soft steamed rice cakes with crispy lentil vada, coconut chutney, and vegetable sambar.",
      image: makeFoodImage("Idli & Sambar", "#3f5f66", "plate"),
      calories: 410, protein: 12, carbs: 66, fat: 11, fiber: 6,
      ratings: [4, 5, 4]
    },
    {
      id: 7, day: "Tuesday", meal: "Lunch",
      name: "Chole Masala, Jeera Rice & Salad",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 bowl chole, rice & salad",
      desc: "Tangy chickpea curry served alongside cumin-tempered basmati rice and sliced onion.",
      image: makeFoodImage("Chole & Rice", "#78481d", "bowl"),
      calories: 600, protein: 19, carbs: 90, fat: 17, fiber: 12,
      ratings: [4, 4, 5]
    },
    {
      id: 8, day: "Tuesday", meal: "Snacks",
      name: "Creamy White Sauce Pasta",
      category: "Special", isSpecial: true, isHighlight: false,
      serving: "1 full plate",
      desc: "Penne tossed in garlic cream sauce with sweet corn, capsicum, oregano, and cheese.",
      image: makeFoodImage("White Sauce Pasta", "#5c5330", "pasta"),
      calories: 380, protein: 12, carbs: 52, fat: 14, fiber: 3,
      ratings: [5, 5, 4, 5]
    },
    {
      id: 9, day: "Tuesday", meal: "Dinner",
      name: "Kadai Paneer, Dal Fry & Butter Roti",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "3 rotis, paneer & dal",
      desc: "Cottage cheese cubes cooked with bell peppers in aromatic kadai masala.",
      image: makeFoodImage("Kadai Paneer", "#80401f", "bowl"),
      calories: 620, protein: 24, carbs: 62, fat: 30, fiber: 7,
      ratings: [5, 4, 4]
    },

    // WEDNESDAY
    {
      id: 10, day: "Wednesday", meal: "Breakfast",
      name: "Aloo Paratha, Curd & Pickle",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "2 parathas & 1 bowl curd",
      desc: "Griddle-roasted stuffed potato parathas paired with cool curd and mango pickle.",
      image: makeFoodImage("Aloo Paratha", "#7a5321", "plate"),
      calories: 450, protein: 11, carbs: 64, fat: 17, fiber: 6,
      ratings: [5, 4, 5]
    },
    {
      id: 11, day: "Wednesday", meal: "Lunch",
      name: "Egg Curry, Steamed Rice & Dal",
      category: "Non-Vegetarian", isSpecial: false, isHighlight: false,
      serving: "2 eggs in gravy, rice & dal",
      desc: "Boiled eggs simmered in onion-tomato masala with steamed rice and plain dal.",
      image: makeFoodImage("Egg Curry & Rice", "#7e3c24", "bowl"),
      calories: 610, protein: 26, carbs: 78, fat: 20, fiber: 6,
      ratings: [4, 4, 3]
    },
    {
      id: 12, day: "Wednesday", meal: "Snacks",
      name: "Veg Puff & Cold Coffee",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 puff + 1 glass coffee",
      desc: "Flaky baked vegetable patty served with chilled frothy coffee.",
      image: makeFoodImage("Puff & Coffee", "#503f35", "cup"),
      calories: 340, protein: 7, carbs: 40, fat: 16, fiber: 2,
      ratings: [5, 4, 5]
    },
    {
      id: 13, day: "Wednesday", meal: "Dinner",
      name: "Chicken Curry, Jeera Rice & Roti",
      category: "Non-Vegetarian", isSpecial: true, isHighlight: true,
      serving: "2 chicken pcs, rice & 2 rotis",
      desc: "Homestyle spiced chicken curry served with jeera rice, soft rotis, and green salad.",
      image: makeFoodImage("Chicken Curry", "#7a2c24", "bowl"),
      calories: 680, protein: 36, carbs: 72, fat: 26, fiber: 5,
      ratings: [5, 5, 5, 4]
    },
    {
      id: 14, day: "Wednesday", meal: "Dinner",
      name: "Gulab Jamun (2 pcs)",
      category: "Dessert", isSpecial: false, isHighlight: false,
      serving: "2 pieces in warm syrup",
      desc: "Soft golden khoya dumplings soaked in cardamom rose sugar syrup.",
      image: makeFoodImage("Gulab Jamun", "#5d3250", "dessert"),
      calories: 260, protein: 4, carbs: 42, fat: 9, fiber: 1,
      ratings: [5, 4, 5]
    },

    // THURSDAY
    {
      id: 15, day: "Thursday", meal: "Breakfast",
      name: "Masala Dosa, Chutney & Sambar",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 large dosa + sides",
      desc: "Crisp golden crepe filled with spiced potato masala, coconut chutney, and sambar.",
      image: makeFoodImage("Masala Dosa", "#6d5022", "plate"),
      calories: 420, protein: 10, carbs: 64, fat: 14, fiber: 5,
      ratings: [5, 4, 4]
    },
    {
      id: 16, day: "Thursday", meal: "Lunch",
      name: "Kadhi Pakora, Rice & Aloo Jeera",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 bowl kadhi, rice & sabzi",
      desc: "Tangy yogurt-gram flour curry with onion pakoras, steamed rice, and cumin potatoes.",
      image: makeFoodImage("Kadhi Pakora", "#735f21", "bowl"),
      calories: 560, protein: 15, carbs: 84, fat: 18, fiber: 7,
      ratings: [3, 2, 3]
    },
    {
      id: 17, day: "Thursday", meal: "Snacks",
      name: "Bread Pakora & Ginger Tea",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 large pakora + 1 cup tea",
      desc: "Deep-fried spiced potato-stuffed bread fritter with mint chutney and hot chai.",
      image: makeFoodImage("Bread Pakora", "#6b4322", "cup"),
      calories: 350, protein: 8, carbs: 44, fat: 16, fiber: 3,
      ratings: [4, 3, 4]
    },
    {
      id: 18, day: "Thursday", meal: "Dinner",
      name: "Palak Paneer, Dal Tadka & Chapati",
      category: "Special", isSpecial: true, isHighlight: true,
      serving: "3 chapatis, palak paneer & dal",
      desc: "Fresh spinach puree simmered with paneer cubes, tempered dal, and whole wheat chapatis.",
      image: makeFoodImage("Palak Paneer", "#2d5c3c", "bowl"),
      calories: 570, protein: 22, carbs: 60, fat: 26, fiber: 8,
      ratings: [5, 4, 4, 5]
    },

    // FRIDAY
    {
      id: 19, day: "Friday", meal: "Breakfast",
      name: "Upma, Boiled Eggs & Banana",
      category: "Non-Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 bowl upma, 2 eggs, 1 banana",
      desc: "Semolina upma tempered with mustard seeds and curry leaves alongside boiled eggs.",
      image: makeFoodImage("Upma & Eggs", "#465e54", "plate"),
      calories: 430, protein: 18, carbs: 56, fat: 14, fiber: 5,
      ratings: [3, 4, 4]
    },
    {
      id: 20, day: "Friday", meal: "Lunch",
      name: "Veg Pulao, Paneer Do Pyaza & Raita",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 plate pulao, curry & raita",
      desc: "Fragrant vegetable pulao paired with onion-rich paneer curry and boondi raita.",
      image: makeFoodImage("Veg Pulao", "#4f5f35", "plate"),
      calories: 630, protein: 21, carbs: 82, fat: 24, fiber: 7,
      ratings: [4, 5, 4]
    },
    {
      id: 21, day: "Friday", meal: "Snacks",
      name: "Maggi Masala & Lemon Tea",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 bowl noodles + 1 cup tea",
      desc: "Hostel favourite masala noodles tossed with peas and carrots, served with lemon tea.",
      image: makeFoodImage("Maggi Masala", "#6f531b", "pasta"),
      calories: 330, protein: 8, carbs: 48, fat: 12, fiber: 3,
      ratings: [5, 4, 5]
    },
    {
      id: 22, day: "Friday", meal: "Dinner",
      name: "Fish Curry, Steamed Rice & Salad",
      category: "Non-Vegetarian", isSpecial: false, isHighlight: false,
      serving: "2 fish pcs, rice & salad",
      desc: "Bengali-style mustard tomato fish curry served with hot steamed rice.",
      image: makeFoodImage("Fish Curry", "#6b3228", "bowl"),
      calories: 620, protein: 32, carbs: 72, fat: 22, fiber: 4,
      ratings: [4, 4, 3]
    },
    {
      id: 23, day: "Friday", meal: "Dinner",
      name: "Vanilla Ice Cream Cup",
      category: "Dessert", isSpecial: false, isHighlight: false,
      serving: "1 scoop cup",
      desc: "Chilled creamy vanilla dessert cup served after Friday dinner.",
      image: makeFoodImage("Vanilla Ice Cream", "#554266", "dessert"),
      calories: 220, protein: 4, carbs: 28, fat: 10, fiber: 0,
      ratings: [5, 5, 4]
    },

    // SATURDAY
    {
      id: 24, day: "Saturday", meal: "Breakfast",
      name: "Chole Bhature & Sweet Lassi",
      category: "Special", isSpecial: true, isHighlight: false,
      serving: "2 bhature, chole & 1 glass lassi",
      desc: "Fluffy puffed bhature with spicy Amritsari chole, pickled onions, and chilled lassi.",
      image: makeFoodImage("Chole Bhature", "#7d451e", "plate"),
      calories: 580, protein: 16, carbs: 76, fat: 24, fiber: 8,
      ratings: [5, 5, 4, 5]
    },
    {
      id: 25, day: "Saturday", meal: "Lunch",
      name: "Khichdi, Aloo Chokha & Papad",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 large bowl khichdi & sides",
      desc: "Comforting moong dal rice khichdi topped with ghee, mashed potato chokha, and papad.",
      image: makeFoodImage("Dal Khichdi", "#6c6122", "bowl"),
      calories: 520, protein: 14, carbs: 86, fat: 13, fiber: 9,
      ratings: [3, 2, 2]
    },
    {
      id: 26, day: "Saturday", meal: "Snacks",
      name: "Pav Bhaji & Masala Tea",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "2 buttered pav + bhaji + tea",
      desc: "Spiced mashed vegetable bhaji topped with butter and lemon beside toasted pav.",
      image: makeFoodImage("Pav Bhaji", "#7c3820", "plate"),
      calories: 390, protein: 10, carbs: 56, fat: 14, fiber: 6,
      ratings: [4, 5, 4]
    },
    {
      id: 27, day: "Saturday", meal: "Dinner",
      name: "Egg Fried Rice & Veg Manchurian",
      category: "Non-Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 plate rice + 4 balls gravy",
      desc: "Wok-tossed egg fried rice served with crispy vegetable manchurian in soy-garlic sauce.",
      image: makeFoodImage("Fried Rice", "#494d32", "bowl"),
      calories: 610, protein: 21, carbs: 82, fat: 21, fiber: 5,
      ratings: [4, 5, 4]
    },

    // SUNDAY
    {
      id: 28, day: "Sunday", meal: "Breakfast",
      name: "Bread Omelette, Milk & Juice",
      category: "Non-Vegetarian", isSpecial: false, isHighlight: false,
      serving: "2-egg omelette, bread, milk, juice",
      desc: "Toasted bread omelette with cornflakes-milk bowl and a glass of chilled fruit juice.",
      image: makeFoodImage("Bread Omelette", "#6a4f25", "plate"),
      calories: 470, protein: 20, carbs: 54, fat: 19, fiber: 3,
      ratings: [5, 4, 4]
    },
    {
      id: 29, day: "Sunday", meal: "Lunch",
      name: "Hyderabadi Chicken Dum Biryani & Raita",
      category: "Special", isSpecial: true, isHighlight: true,
      serving: "1 full plate biryani + raita",
      desc: "Slow-cooked saffron basmati biryani layered with tender spiced chicken and cucumber raita.",
      image: makeFoodImage("Dum Biryani", "#8a361f", "bowl"),
      calories: 740, protein: 36, carbs: 84, fat: 28, fiber: 4,
      ratings: [5, 5, 5, 5, 5]
    },
    {
      id: 30, day: "Sunday", meal: "Lunch",
      name: "Rasmalai (2 pcs)",
      category: "Dessert", isSpecial: false, isHighlight: false,
      serving: "2 chilled pieces",
      desc: "Soft cottage cheese patties soaked in saffron cardamom milk with pistachio slivers.",
      image: makeFoodImage("Rasmalai", "#643a5a", "dessert"),
      calories: 250, protein: 8, carbs: 32, fat: 10, fiber: 0,
      ratings: [5, 5, 4]
    },
    {
      id: 31, day: "Sunday", meal: "Snacks",
      name: "Red Sauce Pasta & Garlic Bread",
      category: "Vegetarian", isSpecial: false, isHighlight: false,
      serving: "1 plate pasta + 2 slices",
      desc: "Tangy tomato-basil arrabbiata pasta served with toasted garlic bread.",
      image: makeFoodImage("Red Sauce Pasta", "#78312a", "pasta"),
      calories: 370, protein: 11, carbs: 54, fat: 12, fiber: 4,
      ratings: [4, 5, 4]
    },
    {
      id: 32, day: "Sunday", meal: "Dinner",
      name: "Paneer Butter Masala, Naan & Dal Makhani",
      category: "Special", isSpecial: true, isHighlight: false,
      serving: "2 naan, paneer & dal makhani",
      desc: "Rich creamy tomato paneer gravy paired with slow-simmered dal makhani and soft butter naan.",
      image: makeFoodImage("Paneer & Naan", "#7b401e", "bowl"),
      calories: 720, protein: 24, carbs: 78, fat: 34, fiber: 7,
      ratings: [5, 5, 4, 5]
    }
  ],
  poll: {
    id: "poll-sun-001",
    question: "What should be next Sunday's Grand Special Lunch?",
    createdDate: "2026-12-15",
    options: [
      { id: "opt-1", label: "Hyderabadi Dum Biryani & Raita", votes: 28 },
      { id: "opt-2", label: "Butter Chicken / Shahi Paneer & Naan", votes: 21 },
      { id: "opt-3", label: "Masala Dosa & South Indian Thali", votes: 14 },
      { id: "opt-4", label: "Chole Bhature, Pulao & Gulab Jamun", votes: 17 }
    ]
  },
  pollHistory: [],
  feedback: [
    {
      id: 101,
      category: "Food Quality",
      dishRef: "Dum Biryani",
      text: "Sunday Biryani spice level and rice texture were really good this week!",
      date: "2026-12-14",
      status: "Resolved"
    },
    {
      id: 102,
      category: "Hygiene",
      dishRef: "General Mess Hall",
      text: "Please keep extra tissue boxes and clean drinking glasses near counter 2 during lunch rush.",
      date: "2026-12-15",
      status: "Reviewed"
    },
    {
      id: 103,
      category: "Variety",
      dishRef: "Thursday Lunch",
      text: "Could we add roasted papad or a light salad bowl with Thursday Kadhi Pakora?",
      date: "2026-12-16",
      status: "Pending"
    },
    {
      id: 104,
      category: "Quantity / Service",
      dishRef: "Snacks Counter",
      text: "White Sauce Pasta ran out quickly around 5:35 PM on Tuesday. Preparing one extra batch would help.",
      date: "2026-12-16",
      status: "Pending"
    }
  ]
};

// Deep copy helper so DEFAULT_DATA is never accidentally modified
function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Read shared HallBite data from localStorage
function getData() {
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      var initial = cloneData(DEFAULT_DATA);
      saveData(initial);
      return initial;
    }
    var parsed = JSON.parse(saved);
    if (!parsed.menu || !Array.isArray(parsed.menu)) {
      parsed.menu = cloneData(DEFAULT_DATA.menu);
    }
    if (!parsed.nutritionGoals) {
      parsed.nutritionGoals = cloneData(DEFAULT_NUTRITION_GOALS);
    }
    if (!Array.isArray(parsed.favourites)) {
      parsed.favourites = [];
    }
    if (!Array.isArray(parsed.votedPollIds)) {
      parsed.votedPollIds = [];
    }
    if (!parsed.poll || !Array.isArray(parsed.poll.options)) {
      parsed.poll = cloneData(DEFAULT_DATA.poll);
    }
    if (!Array.isArray(parsed.pollHistory)) {
      parsed.pollHistory = [];
    }
    if (!Array.isArray(parsed.feedback)) {
      parsed.feedback = [];
    }
    return parsed;
  } catch (err) {
    return cloneData(DEFAULT_DATA);
  }
}

// Save shared HallBite data back to localStorage
function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    // Ignore storage quota errors in restricted browsing modes
  }
}

// Reset everything back to default SNVH sample data
function resetAllData() {
  var fresh = cloneData(DEFAULT_DATA);
  saveData(fresh);
  return fresh;
}

// Calculate average star rating of a dish
function getAverageRating(dish) {
  if (!dish || !dish.ratings || dish.ratings.length === 0) {
    return 0;
  }
  var sum = 0;
  for (var i = 0; i < dish.ratings.length; i++) {
    sum = sum + Number(dish.ratings[i]);
  }
  return sum / dish.ratings.length;
}

// Safely escape user text before inserting into HTML (prevents broken layout / XSS)
function escapeHtml(text) {
  if (text === null || text === undefined) {
    return "";
  }
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Return today's weekday name (e.g. "Thursday")
function getTodayName() {
  var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return names[new Date().getDay()];
}

// Find the next weekday name after a given day
function getNextDayName(dayName) {
  var idx = DAYS.indexOf(dayName);
  if (idx === -1) {
    return DAYS[0];
  }
  return DAYS[(idx + 1) % 7];
}

// Return meal timing string for a meal name
function getMealTimeLabel(mealName) {
  for (var i = 0; i < MEAL_TIMINGS.length; i++) {
    if (MEAL_TIMINGS[i].meal === mealName) {
      return MEAL_TIMINGS[i].label;
    }
  }
  return "";
}

// Badge CSS class helper for food categories
function getCategoryBadgeClass(cat) {
  if (cat === "Vegetarian") return "badge badge-veg";
  if (cat === "Non-Vegetarian") return "badge badge-nonveg";
  if (cat === "Special") return "badge badge-special";
  if (cat === "Dessert") return "badge badge-dessert";
  return "badge";
}

// Theme toggle helpers (shared between student and admin pages)
function applySavedTheme() {
  var mode = "slate";
  try {
    mode = localStorage.getItem(THEME_KEY) || "slate";
  } catch (err) {
    mode = "slate";
  }
  if (mode === "light") {
    document.body.classList.add("light-mode");
  } else {
    document.body.classList.remove("light-mode");
  }
  updateThemeButtonText();
}

function toggleTheme() {
  document.body.classList.toggle("light-mode");
  var isLight = document.body.classList.contains("light-mode");
  try {
    localStorage.setItem(THEME_KEY, isLight ? "light" : "slate");
  } catch (err) {
    // Ignore storage error
  }
  updateThemeButtonText();
}

function updateThemeButtonText() {
  var btn = document.getElementById("theme-toggle-btn");
  if (!btn) return;
  if (document.body.classList.contains("light-mode")) {
    btn.textContent = "Switch to Dark Slate Theme";
  } else {
    btn.textContent = "Switch to Light Cream Theme";
  }
}

// Safe image URL check (allows data:image/svg+xml, http://, https://)
function getSafeImageUrl(url, fallbackLabel) {
  if (url && (url.indexOf("data:image/") === 0 || url.indexOf("https://") === 0 || url.indexOf("http://") === 0)) {
    return url;
  }
  return makeFoodImage(fallbackLabel || "SNVH Meal", "#3b5f5f", "plate");
}
