// Harmony Hills hours. Change them here and the page updates itself.
// Times are 24-hour, Wisconsin time: [8, 10] means 8 AM to 10 AM.
var HOURS = {
  // Sunday first
  week: [
    [[16, 18]],
    [[8, 10], [16, 18]],
    [[8, 10], [16, 18]],
    [[8, 10], [16, 18]],
    [[8, 10], [16, 18]],
    [[8, 10], [16, 18]],
    [[8, 10], [16, 17]]
  ],
  // Days that differ from the normal week. [] means no drop-off or pickup.
  special: {
    "2026-12-24": [[8, 10]],
    "2026-12-25": [],
    "2026-12-31": [[8, 10]],
    "2027-01-01": []
  },
  // Holiday card near the top of the page. Hides itself after showUntil.
  // Source: their public Facebook post, December 18, 2026.
  holiday: {
    showFrom: "2026-12-18",
    showUntil: "2027-01-03",
    title: "Holiday hours",
    rows: [
      ["Christmas Eve", "8\u201310 AM only"],
      ["Christmas Day", "No drop-off or pickup"],
      ["New Year\u2019s Eve", "8\u201310 AM only"],
      ["New Year\u2019s Day", "No drop-off or pickup"],
      ["Doggie daycare", "Back Monday, Jan 4"],
      ["Grooming", "Back the first full week of January"]
    ],
    note: "All other days follow the normal drop-off and pickup times. Merry Christmas from the Harmony Hills family!"
  }
};
