/* The Dugout, demo B. Everything here reads from data.js; the owner never edits this file. */
(function () {
  var D = window.DUGOUT_B;
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- Phone menu ---------- */
  var navBtn = $("navToggle"), nav = $("mainNav");
  function setNav(open) { navBtn.setAttribute("aria-expanded", open ? "true" : "false"); nav.classList.toggle("is-open", open); navBtn.querySelector(".sr-only").textContent = open ? "Close site menu" : "Open site menu"; }
  navBtn.addEventListener("click", function () { setNav(navBtn.getAttribute("aria-expanded") !== "true"); });
  // Close first, then jump, so the shrinking menu doesn't throw off where the page lands.
  nav.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a || !nav.classList.contains("is-open")) return;
    var t = document.querySelector(a.getAttribute("href"));
    setNav(false);
    if (t) { e.preventDefault(); requestAnimationFrame(function () { t.scrollIntoView({ behavior: "smooth" }); history.pushState(null, "", a.getAttribute("href")); }); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setNav(false); navBtn.focus(); } });

  /* ---------- Hours: "26:30" means 2:30 AM the next morning ---------- */
  function mins(t) { var p = t.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fmt(t) {
    var m = mins(t) % 1440, h = Math.floor(m / 60), mm = m % 60;
    var ap = h >= 12 ? "PM" : "AM", h12 = h % 12 || 12;
    if (m === 0) return "Midnight";
    if (m === 720) return "Noon";
    return h12 + (mm ? ":" + String(mm).padStart(2, "0") : "") + " " + ap;
  }

  // Is the bar open right now (Merrill time)? Checks yesterday's late night too.
  function status(now) {
    var day = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    var y = D.hours[(day + 6) % 7];
    if (!y.closed && mins(y.close) > 1440 && m < mins(y.close) - 1440) {
      return { open: true, until: y.close };
    }
    var t = D.hours[day];
    if (!t.closed && m >= mins(t.open) && m < mins(t.close)) return { open: true, until: t.close };
    if (!t.closed && m < mins(t.open)) return { open: false, opensToday: t.open };
    return { open: false };
  }

  function merrillNow() {
    try {
      var s = new Date().toLocaleString("en-US", { timeZone: "America/Chicago" });
      return new Date(s);
    } catch (e) { return new Date(); }
  }

  var now = merrillNow(), today = now.getDay(), st = status(now), T = D.hours[today];

  // Ticket
  $("ticketDay").textContent = T.day;
  $("ticketHours").textContent = T.closed ? "Closed today" : "Gates " + fmt(T.open) + " \u2013 " + fmt(T.close);
  $("ticketSpecial").textContent = T.special;
  var start = new Date(now.getFullYear(), 0, 0);
  $("stubNum").textContent = "No. " + String(Math.floor((now - start) / 864e5)).padStart(4, "0");
  var stamp = $("stamp");
  stamp.textContent = st.open ? "Open now" : "Closed now";
  stamp.className = "stamp " + (st.open ? "is-open" : "is-closed");
  stamp.hidden = false;

  var line = st.open ? "Open now, last call " + fmt(st.until) + "."
    : st.opensToday ? "Closed right now. Opens today at " + fmt(st.opensToday).replace("Noon", "noon") + "."
    : "Closed right now.";
  $("statusLine").textContent = line;
  var scs = $("scStamp");
  scs.textContent = st.open ? "Open now" : "Closed now";
  scs.className = "sc-stamp " + (st.open ? "is-open" : "is-closed");

  // Scorecard rows (week starts Monday, like a series)
  var order = [1, 2, 3, 4, 5, 6, 0], body = $("scBody");
  order.forEach(function (i) {
    var h = D.hours[i], tr = el("tr", i === today ? "is-today" : "");
    var th = el("th", null, h.day); th.scope = "row";
    if (i === today) { th.appendChild(el("span", "pencil", "today")); }
    tr.appendChild(th);
    tr.appendChild(el("td", h.closed ? "x" : "", h.closed ? "\u2014" : fmt(h.open)));
    tr.appendChild(el("td", h.closed ? "x" : "", h.closed ? "\u2014" : fmt(h.close)));
    tr.appendChild(el("td", "deck", h.special + (h.sample ? " *" : "")));
    body.appendChild(tr);
  });

  /* ---------- Program (menu) with tabs ---------- */
  var tabs = $("tabs"), prog = $("programBody"), panels = [], buttons = [];
  function price(p) { return /^\d+(\.\d+)?$/.test(p) ? parseFloat(p) : null; }

  D.menu.forEach(function (sec, idx) {
    var b = el("button", "tab", sec.tab);
    b.type = "button"; b.setAttribute("role", "tab");
    b.id = "tab-" + idx; b.setAttribute("aria-controls", "panel-" + idx);
    b.setAttribute("aria-selected", idx === 0 ? "true" : "false");
    b.tabIndex = idx === 0 ? 0 : -1;
    tabs.appendChild(b); buttons.push(b);

    var p = el("div", "panel"); p.id = "panel-" + idx;
    p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id);
    p.hidden = idx !== 0;
    if (sec.note) p.appendChild(el("p", "panel-note", sec.note));
    var ul = el("ul", "items");
    sec.items.forEach(function (it) {
      var li = el("li", "item");
      var row = el("div", "item-row");
      var nm = el("span", "item-name", it.name);
      if (it.fav) nm.appendChild(el("span", "fav", "Fan favorite"));
      row.appendChild(nm);
      row.appendChild(el("span", "dots"));
      row.appendChild(el("span", "item-price", it.price ? "$" + it.price.replace(/ \/ /g, " / $") : "Ask"));
      li.appendChild(row);
      if (it.desc) li.appendChild(el("p", "item-desc", it.desc));
      var pr = price(it.price);
      if (pr !== null) {
        var add = el("button", "add", "+");
        add.type = "button";
        add.setAttribute("aria-label", "Add " + it.name + " to your order card");
        add.addEventListener("click", function () { addItem(it.name, pr, add); });
        li.appendChild(add);
      }
      ul.appendChild(li);
    });
    p.appendChild(ul);
    prog.appendChild(p); panels.push(p);
  });

  function select(i, focus) {
    buttons.forEach(function (b, k) {
      var on = k === i;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focus) buttons[i].focus();
  }
  buttons.forEach(function (b, i) {
    b.addEventListener("click", function () { select(i); });
    b.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") select((i + 1) % buttons.length, true);
      if (e.key === "ArrowLeft") select((i - 1 + buttons.length) % buttons.length, true);
    });
  });

  var sl = $("sauces");
  D.sauces.forEach(function (s, i) {
    var li = el("li"); li.style.setProperty("--heat", i / (D.sauces.length - 1));
    li.appendChild(el("span", "s-num", String(i + 1)));
    li.appendChild(el("span", "s-name", s));
    sl.appendChild(li);
  });

  /* ---------- Order card ---------- */
  var KEY = "dugoutB.order", cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function addItem(name, pr, btn) {
    var f = cart.filter(function (c) { return c.name === name; })[0];
    if (f) f.qty++; else cart.push({ name: name, price: pr, qty: 1 });
    save(); renderCart();
    if (btn) { btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop"); btn.textContent = "\u2713"; setTimeout(function () { btn.textContent = "+"; }, 900); }
  }
  function renderCart() {
    var list = $("otList"), n = 0, tot = 0;
    list.textContent = "";
    if (!cart.length) list.appendChild(el("li", "ot-empty", "Nothing yet. Try the curds."));
    cart.forEach(function (c, i) {
      n += c.qty; tot += c.qty * c.price;
      var li = el("li", "ot-item");
      li.appendChild(el("span", "ot-qty", c.qty + "\u00d7"));
      li.appendChild(el("span", "ot-name", c.name));
      li.appendChild(el("span", "ot-price", "$" + (c.qty * c.price).toFixed(2)));
      var rm = el("button", "ot-rm", "\u2212"); rm.type = "button";
      rm.setAttribute("aria-label", "Remove one " + c.name);
      rm.addEventListener("click", function () { c.qty--; if (c.qty <= 0) cart.splice(i, 1); save(); renderCart(); });
      li.appendChild(rm);
      list.appendChild(li);
    });
    $("otCount").textContent = n + (n === 1 ? " item" : " items");
    $("otTotal").textContent = "$" + tot.toFixed(2);
    var bc = $("barCount"); bc.hidden = !n; bc.textContent = n;
  }
  $("otClear").addEventListener("click", function () { cart = []; save(); renderCart(); });
  renderCart();

  /* ---------- Reviews as clippings ---------- */
  var cl = $("clippings");
  D.reviews.forEach(function (r, i) {
    var f = el("figure", "clip c" + (i % 3));
    var q = el("blockquote"); q.appendChild(el("p", null, "\u201c" + r.text + "\u201d"));
    f.appendChild(q);
    f.appendChild(el("figcaption", null, "\u2014 " + r.from));
    cl.appendChild(f);
  });

  /* ---------- Events as stubs ---------- */
  var sb = $("stubs");
  D.events.forEach(function (e) {
    var a = el("article", "evstub");
    a.appendChild(el("p", "ev-when", e.when));
    a.appendChild(el("h3", null, e.title));
    a.appendChild(el("p", "ev-text", e.text));
    if (e.sample) a.appendChild(el("p", "ev-sample", "Sample event"));
    sb.appendChild(a);
  });

  /* ---------- Today's chalk (notice bar) ---------- */
  var NK = "dugoutB.chalk";
  function showNotice(t) {
    $("noticeText").textContent = t;
    $("notice").hidden = !t;
  }
  var saved = null;
  try { saved = localStorage.getItem(NK); } catch (e) {}
  showNotice(saved || D.notice || "");
  if (saved) $("chalkInput").value = saved;
  $("chalkForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("chalkInput").value.trim();
    try { v ? localStorage.setItem(NK, v) : localStorage.removeItem(NK); } catch (err) {}
    showNotice(v || D.notice || "");
    if (v) window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("chalkClear").addEventListener("click", function () {
    $("chalkInput").value = "";
    try { localStorage.removeItem(NK); } catch (e) {}
    showNotice(D.notice || "");
  });
})();
