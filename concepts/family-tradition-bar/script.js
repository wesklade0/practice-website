// Family Tradition Bar concept: jukebox picker, last-call countdown, scroll reveals.

(function () {
  // ----- Jukebox: each button swaps the "now playing" card -----
  var picks = {
    pizza: {
      code: "A1", title: "Pizza night", img: "img/pizza.webp",
      alt: "A pepperoni pizza cut into squares on a wooden board",
      text: "Folks rave about the pizza here, especially the BBQ pulled pork. Grab a pie for the table and a pitcher to go with it.",
      link: "#pizza", linkText: "See the pizza \u2192"
    },
    cold: {
      code: "A2", title: "Something cold", img: "img/cheers.webp",
      alt: "Two friends clinking pints of beer",
      text: "Reviewers mention a big drink selection. Ice-cold beer, a stool at the rail, and nowhere you need to be.",
      link: "#visit", linkText: "Plan your stop \u2192"
    },
    neat: {
      code: "B1", title: "Whiskey, neat", img: "img/whiskey.webp",
      alt: "Glasses of whiskey over ice",
      text: "Slow night? Ask what's on the back bar and take your time with it. Last call isn't until 2 AM.",
      link: "#visit", linkText: "Check the hours \u2192"
    },
    crew: {
      code: "B2", title: "Bring the crew", img: "img/music.webp",
      alt: "A man in a cowboy hat playing acoustic guitar",
      text: "Birthdays, after-work rounds, the whole team after the game. Call ahead for a big group. There's plenty of parking if you come early.",
      link: "tel:+17154546656", linkText: "Call (715) 454-6656 \u2192"
    }
  };

  var keys = document.querySelectorAll(".jb-key");
  var card = document.getElementById("jb-card");
  var el = {
    code: document.getElementById("jb-code"),
    h: document.getElementById("jb-h"),
    p: document.getElementById("jb-p"),
    a: document.getElementById("jb-a"),
    img: document.getElementById("jb-img")
  };

  function play(name) {
    var d = picks[name];
    if (!d) return;
    keys.forEach(function (k) {
      var on = k.getAttribute("data-pick") === name;
      k.classList.toggle("is-on", on);
      k.setAttribute("aria-selected", on ? "true" : "false");
    });
    el.code.textContent = d.code;
    el.h.textContent = d.title;
    el.p.textContent = d.text;
    el.a.textContent = d.linkText;
    el.a.setAttribute("href", d.link);
    el.img.src = d.img;
    el.img.alt = d.alt;
    card.classList.remove("swap");
    void card.offsetWidth; // restart the animation
    card.classList.add("swap");
  }

  keys.forEach(function (k) {
    k.addEventListener("click", function () { play(k.getAttribute("data-pick")); });
  });

  // ----- Last-call countdown (bar is listed as open until 2 AM) -----
  // Uses Wisconsin time (America/Chicago) so it is right wherever the visitor is.
  var out = document.getElementById("lastcall-time");
  function wiNow() {
    var s = new Date().toLocaleString("en-US", { timeZone: "America/Chicago" });
    return new Date(s);
  }
  function tick() {
    var now = wiNow();
    var close = new Date(now);
    close.setHours(2, 0, 0, 0);
    if (now >= close) close.setDate(close.getDate() + 1);
    var mins = Math.round((close - now) / 60000);
    var h = Math.floor(mins / 60), m = mins % 60;
    if (now.getHours() >= 2 && now.getHours() < 10) {
      out.textContent = "Lights are off for now. See you later today.";
    } else if (mins <= 60) {
      out.textContent = mins + " min to last call. Order up!";
    } else {
      out.textContent = h + " hr " + m + " min till last call tonight";
    }
  }
  if (out) { tick(); setInterval(tick, 30000); }

  // ----- Reveal sections as they scroll into view -----
  var targets = document.querySelectorAll(".sec-head, .jukebox, .pizza-photo, .pizza-copy, .visit-card, .map-wrap");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    targets.forEach(function (t) { t.classList.add("reveal"); io.observe(t); });
  }

  // ----- Phone menu -----
  var header = document.querySelector(".top");
  var menuBtn = document.getElementById("menu-btn");
  function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(!header.classList.contains("menu-open")); });
    header.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", function (e) { if (!header.contains(e.target)) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });
  }
})();
