// South Chase Saloon concept: "Most Wanted" day picker, sample hours, scroll reveals.
(function () {
  // Sample specials. Placeholders for the saloon to replace with the real lineup.
  var week = [
    { d: "Sun", name: "Broasted Chicken Dinner", desc: "Last seen feeding a whole table. Call ahead for big orders.", reward: "$\u2013.\u2013\u2013", img: "img/chicken.webp" },
    { d: "Mon", name: "Burger & a Beer", desc: "Wanted for starting the week right.", reward: "$\u2013.\u2013\u2013", img: "img/burger.webp" },
    { d: "Tue", name: "BLT & Fries", desc: "Stacked high and known to run with a basket of fries.", reward: "$\u2013.\u2013\u2013", img: "img/spread.webp" },
    { d: "Wed", name: "Wing Night", desc: "Armed with sauce. Approach with napkins.", reward: "$\u2013.\u2013\u2013", img: "img/chicken.webp" },
    { d: "Thu", name: "Bacon Cheeseburger", desc: "Last seen with crispy bacon and a pile of fries.", reward: "$\u2013.\u2013\u2013", img: "img/burger.webp" },
    { d: "Fri", name: "Friday Bar Spread", desc: "Burgers, baskets and cold bottles. Bring the whole gang.", reward: "$\u2013.\u2013\u2013", img: "img/spread.webp" },
    { d: "Sat", name: "Whiskey Saturday", desc: "Seen pouring neat, on the rocks, or in an old fashioned.", reward: "$\u2013.\u2013\u2013", img: "img/whiskey.webp" }
  ];
  // Hours from public listings, for the saloon to confirm. 24h clock; null = closed.
  var hours = [
    { open: 11, close: 24 }, { open: 16, close: 21 }, { open: 11, close: 24 }, { open: 11, close: 24 },
    { open: 11, close: 24 }, { open: 11, close: 26 }, { open: 11, close: 26 }
  ];
  var dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  var today = new Date().getDay();
  var tabs = document.querySelector(".days");
  var list = document.getElementById("week-list");
  var poster = document.getElementById("poster");
  var stamp = document.getElementById("stamp");

  // Order the week starting Monday for display.
  var order = [1, 2, 3, 4, 5, 6, 0];
  order.forEach(function (i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.textContent = week[i].d;
    b.dataset.day = i;
    if (i === today) b.classList.add("is-today");
    b.addEventListener("click", function () { show(i); });
    tabs.appendChild(b);

    var li = document.createElement("li");
    li.dataset.day = i;
    li.innerHTML = '<span class="d"></span><span class="w"></span>';
    li.querySelector(".d").textContent = week[i].d;
    li.querySelector(".w").textContent = week[i].name;
    li.addEventListener("click", function () { show(i); document.getElementById("wanted").scrollIntoView({ behavior: "smooth" }); });
    list.appendChild(li);
  });

  function show(i) {
    var s = week[i];
    document.getElementById("poster-name").textContent = s.name;
    document.getElementById("poster-desc").textContent = s.desc;
    document.getElementById("poster-reward").textContent = s.reward;
    var img = document.getElementById("poster-img");
    img.src = s.img;
    img.alt = s.name;
    tabs.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-selected", String(+b.dataset.day === i)); });
    list.querySelectorAll("li").forEach(function (li) { li.classList.toggle("active", +li.dataset.day === i); });
    poster.classList.remove("flip"); void poster.offsetWidth; poster.classList.add("flip");
    stamp.classList.remove("show");
    if (i === today) { void stamp.offsetWidth; setTimeout(function () { stamp.classList.add("show"); }, 350); }
  }
  show(today);

  // Hours table + open-now badge.
  function fmt(h) {
    h = h % 24;
    if (h === 0) return "Midnight";
    var ap = h >= 12 ? "PM" : "AM";
    return ((h + 11) % 12 + 1) + " " + ap;
  }
  var body = document.getElementById("hours-body");
  order.forEach(function (i) {
    var tr = document.createElement("tr");
    if (i === today) tr.className = "today";
    var h = hours[i];
    tr.innerHTML = "<td></td><td></td>";
    tr.cells[0].textContent = dayNames[i];
    tr.cells[1].textContent = h ? fmt(h.open) + " \u2013 " + fmt(h.close) : "Closed";
    body.appendChild(tr);
  });
  var now = new Date();
  var hr = now.getHours() + now.getMinutes() / 60;
  var yest = (today + 6) % 7;
  var isOpen = (hours[today] && hr >= hours[today].open && hr < hours[today].close) ||
               (hours[yest] && hours[yest].close > 24 && hr < hours[yest].close - 24);
  var badge = document.getElementById("open-badge");
  badge.textContent = isOpen ? "\u2605 Open now" : "Closed right now";
  badge.classList.add(isOpen ? "open" : "closed");

  // Phone menu.
  var hdr = document.querySelector(".top");
  var menuBtn = document.getElementById("menu-btn");
  function setMenu(open) {
    hdr.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  menuBtn.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
  hdr.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", function (e) { if (!hdr.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 720) setMenu(false); });

  // Reveal on scroll.
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }
})();
