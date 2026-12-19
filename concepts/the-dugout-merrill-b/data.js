/*
  THE DUGOUT (demo B, classic ballpark): everything the owner would change lives in this one file.
  Change a price, a special or the hours here and every part of the page updates
  (the ticket at the top, the open/closed stamp, the scorecard, the menu and the order card).

  Sources: hours from Restaurantji; menu items and prices from a menu photo posted
  on Restaurantji (may be out of date); reviews quoted word for word from Restaurantji
  and Travel Wisconsin. Anything marked sample: true is a placeholder.
*/
window.DUGOUT_B = {
  phone: "(715) 536-8870",
  phoneHref: "tel:+17155368870",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=N2472+County+Rd+K+Merrill+WI+54452",
  facebook: "https://www.facebook.com/thedugoutmerrill",
  address: ["N2472 County Rd K", "Merrill, WI 54452"],

  // Tonight's note. Leave it empty ("") to hide the bar at the top.
  notice: "",

  // 0 = Sunday. Times are 24h; past midnight keeps counting (2:30 AM = "26:30").
  hours: [
    { day: "Sunday",    key: "SUN", open: "12:00", close: "23:00", special: "Game day. Every game on every TV, cold pitchers all afternoon.", sample: true },
    { day: "Monday",    key: "MON", closed: true, special: "Closed. Rest up, slugger. See you Tuesday." },
    { day: "Tuesday",   key: "TUE", open: "11:00", close: "23:00", special: "Ask the bartender about today's special.", sample: true },
    { day: "Wednesday", key: "WED", open: "11:00", close: "26:00", special: "Weinie Wednesday: 2 authentic Chicago dogs + home fries for $8." },
    { day: "Thursday",  key: "THU", open: "11:00", close: "26:00", special: "Italian Thursday: spaghetti, lasagna or alfredo from $11, garlic bread included." },
    { day: "Friday",    key: "FRI", open: "11:00", close: "26:30", special: "Friday fish fry, a customer favorite. Open till 2:30 AM." },
    { day: "Saturday",  key: "SAT", open: "12:00", close: "26:30", special: "Late game? We're open till 2:30 AM.", sample: true }
  ],

  // fav: true puts a "Fan favorite" tag on it.
  menu: [
    { tab: "Starters", items: [
      { name: "\u201cBetter Than Fair Curds\u201d", price: "6.00", fav: true, desc: "Wisconsin cheese curds, fried golden. Better than the ones at the fair, and you don't have to park." },
      { name: "Hodge Podge", price: "12.00", desc: "A little of everything: onion rings, mozzarella sticks, chicken strips and more. Built for the whole table." },
      { name: "Waffle Fries", price: "3.00 / 5.00", desc: "Small or large." },
      { name: "Chicken Tenders", price: "6.00" },
      { name: "Onion Rings", price: "5.00" },
      { name: "Jalape\u00f1o Poppers", price: "5.00" },
      { name: "Fried Pickle Slices", price: "5.00" },
      { name: "Mozzarella Sticks", price: "5.00" },
      { name: "Homemade Egg Rolls", price: "2.50 ea" },
      { name: "Broccoli Bites", price: "5.00" },
      { name: "Soft Pretzel with Cheese", price: "4.00" },
      { name: "Chili Cheese Dog", price: "3.00" }
    ]},
    { tab: "Burgers", items: [
      { name: "Homerun Burger", price: "8.50", fav: true, desc: "Fried onion, jalape\u00f1o, bacon, pepper jack and chipotle ranch." },
      { name: "Grand Slam Burger", price: "8.50", desc: "Onion rings, bacon, pepper jack and BBQ sauce." },
      { name: "\u201cBetter Than Fair Curds\u201d Burger", price: "8.50", desc: "Bacon, American cheese and a pile of fried curds." },
      { name: "Chicken Heater", price: "8.00", desc: "Spicy chicken, pepper jack, jalape\u00f1os and buffalo sauce." },
      { name: "Mushroom & Swiss", price: "8.00" },
      { name: "Patty Melt", price: "8.00", desc: "Fried onions and Swiss on toasted bread." },
      { name: "Single \u00bc lb Burger", price: "6.00", fav: true },
      { name: "Double \u00bc lb Burger", price: "8.00" },
      { name: "Crispy or Grilled Chicken", price: "6.50" },
      { name: "Lamb Gyro", price: "6.00", desc: "Authentic Grecian lamb, tomato, raw onion and tzatziki on pita. Regulars ask for extra meat." }
    ]},
    { tab: "Wraps", note: "Every wrap comes with chips.", items: [
      { name: "Chicken Bacon Avocado", price: "8.00", fav: true, desc: "Grilled chicken, bacon, lettuce, tomato, avocado and ranch." },
      { name: "Buffalo Chicken", price: "8.00", desc: "Breaded spicy chicken, cabbage, shredded cheese, buffalo sauce and blue cheese." },
      { name: "Chicken Caesar", price: "8.00", desc: "Grilled chicken, lettuce, parmesan, croutons and Caesar." },
      { name: "Southwest Steak", price: "8.00", desc: "Steak, onion, tomato, pepper jack, red onion and chipotle." },
      { name: "Philly Cheese Steak", price: "8.00", desc: "Sirloin, onion, peppers and cheese." },
      { name: "BLT", price: "8.00", desc: "Bacon, lettuce, tomato and mayo." }
    ]},
    { tab: "Wings", note: "Pick any sauce from the bullpen list below. Side of ranch or blue cheese +.50.", items: [
      { name: "Bone-in Wings (6 pc)", price: "8.50", fav: true },
      { name: "Boneless Wings (10 pc)", price: "7.50" }
    ]},
    { tab: "Weekly", items: [
      { name: "Weinie Wednesday: 2 Chicago dogs", price: "8.00", fav: true, desc: "All-beef dog on a poppy seed bun with yellow mustard, onion, sweet pickle relish, a dill spear, tomato, sport peppers and celery salt. Comes with home fries. Any other day, $5 a dog." },
      { name: "Italian Thursday: Spaghetti, Lasagna or Alfredo", price: "11.00", desc: "All Thursday dinners come with garlic bread (extra garlic bread $1)." },
      { name: "Chicken Alfredo", price: "12.00" },
      { name: "Shrimp Alfredo", price: "13.00" },
      { name: "Shrimp & Chicken Alfredo", price: "14.00" },
      { name: "Taste of Italy", price: "13.00", desc: "Spaghetti, lasagna and alfredo on one plate." },
      { name: "Friday Fish Fry", price: "", fav: true, desc: "The classic Wisconsin Friday. Ask what's frying this week." },
      { name: "Fish Tacos (2)", price: "11.00", desc: "Deep-fried haddock, sweet and tangy slaw, cheddar and crispy jalape\u00f1os." },
      { name: "Shrimp Tacos (2)", price: "12.00" }
    ]}
  ],

  // Mild to hottest, in the order the menu lists them.
  sauces: [
    "Honey Mustard", "Garlic Parmesan", "BBQ", "Sweet Chili", "Firecracker", "Chipotle Ranch",
    "Stingin' Honey Teriyaki", "Honey Sriracha", "Korean Pepper", "Buffalo", "Mango Habanero"
  ],

  // Word for word. The owner can paste in more (Google, Facebook) any time.
  reviews: [
    { text: "great food, service and atmosphere! I give this place a 10!!!", from: "Restaurantji review" },
    { text: "Awesome chicken bacon wrap with ranch and avocado!!!! Friend staff great atmosphere!!! crab rangoon made there fresh.", from: "Restaurantji review" },
    { text: "awesome place. food was excellent. service was excellent. Will definitely go back.", from: "Restaurantji review" },
    { text: "Stop on out to enjoy whatever game is on. Enjoy food with your beverages while rooting your team on.", from: "The Dugout's Travel Wisconsin listing" },
    { text: "will most definitely be back!", from: "Restaurantji review" }
  ],

  events: [
    { when: "Every Sunday", title: "Packers game day", text: "Every game on the TVs, pitchers on the bar, wings coming out hot.", sample: true },
    { when: "Watch Facebook for dates", title: "Live classic country", text: "A great night of friends, fun and classic country music, 8 to 11 PM.", sample: true },
    { when: "Every Thursday", title: "Italian Thursday", text: "Pasta night at a ball-field bar. Garlic bread with every dinner." }
  ]
};
