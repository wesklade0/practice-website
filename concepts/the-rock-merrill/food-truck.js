// ============================================================
//  FOOD TRUCK: the only file the owner needs to touch.
//  here: true  -> food truck is OPEN, section shows on the site
//  here: false -> food truck is closed, section disappears
//  Add, change or delete menu lines the same way.
//  (Everything below is SAMPLE text for the concept.)
// ============================================================
window.FOOD_TRUCK = {
  here: true,
  name: "Truck name goes here",
  when: "Fridays and Saturdays, 4 to 9 PM (weather permitting)",
  note: "Parked right out front. Order at the window, eat at the bar or down by the water.",
  menu: [
    { item: "Smash burger", price: "10", desc: "Two patties, American cheese, pickles, griddled onions" },
    { item: "Walleye basket", price: "14", desc: "Beer-battered walleye, fries, coleslaw" },
    { item: "Cheese curds", price: "8", desc: "Wisconsin white cheddar, ranch on the side" },
    { item: "Pulled pork sandwich", price: "11", desc: "Smoked low and slow, slaw on top" },
    { item: "Loaded fries", price: "9", desc: "Cheese sauce, bacon, green onion" }
  ]
};
