// Small extras. The site works without this file; it only adds the live touches.
(function () {
  // 1) "Open now" badge + highlight today's row, from the hours the owner typed.
  var H = window.HOURS || [];
  var badge = document.querySelector("[data-open-status]");
  var days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var now = new Date();
  var mins = now.getHours() * 60 + now.getMinutes();
  var di = now.getDay();
  function row(i) { return H.find(function (h) { return h.d === days[(i + 7) % 7]; }); }
  function fmt(m) { m = m % 1440; var h = Math.floor(m / 60), mm = m % 60; var ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + " " + ap; }
  function openSpan(r) { if (!r || r.c || r.o == null || r.x == null) return null; var x = r.x <= r.o ? r.x + 1440 : r.x; return [r.o, x]; }
  var today = row(di), yday = row(di - 1);
  var text = "", cls = "", noteRow = null;
  var y = openSpan(yday), t = openSpan(today);
  if (y && mins + 1440 < y[1]) { text = "Open now until " + fmt(y[1]); cls = "open"; noteRow = yday; }       // after midnight on a late night
  else if (t && today.b && mins >= today.b[0] && mins < today.b[1]) { text = "On a break. Opens again at " + fmt(today.b[1]); cls = "soon"; }   // closes for part of the day
  else if (t && today.b && mins >= t[0] && mins < today.b[0]) { text = "Open now until " + fmt(today.b[0]); cls = "open"; noteRow = today; }
  else if (t && mins >= t[0] && mins < t[1]) { text = "Open now until " + fmt(t[1]); cls = "open"; noteRow = today; }
  else if (t && mins < t[0]) { text = "Opens today at " + fmt(t[0]); cls = "soon"; noteRow = today; }
  else {
    for (var k = 1; k <= 7; k++) { var n = openSpan(row(di + k)); if (n) { var name = k === 1 ? "tomorrow" : ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][(di + k) % 7]; text = "Closed now. Opens " + name + " at " + fmt(n[0]); break; } }
  }
  // Holiday closures the owner entered win over the weekly hours.
  var isoToday = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  var closed = (window.CLOSURES || []).find(function (c) { return c.from <= isoToday && isoToday <= (c.to || c.from); });
  if (closed) { text = closed.note || "Closed today"; cls = ""; noteRow = null; }
  if (badge && text) { badge.textContent = text; badge.className = "status " + cls; badge.hidden = false; }
  if (noteRow && noteRow.n && badge) badge.textContent += " (" + noteRow.n.toLowerCase() + ")";
  document.querySelectorAll(".hours tr").forEach(function (tr) {
    if ((tr.getAttribute("data-day") || "").slice(0, 3).toLowerCase() === days[di]) tr.classList.add("today");
  });

  // 2) Hide a banner or event whose date has passed (in case nobody rebuilt the site).
  var iso = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  document.querySelectorAll("[data-until]").forEach(function (el) { if (el.getAttribute("data-until") < iso) el.remove(); });
  document.querySelectorAll(".events li[data-date]").forEach(function (el) { if (el.getAttribute("data-date") < iso) el.remove(); });

  // 3) Tap a gallery photo to see it big.
  var dlg = document.querySelector(".lightbox");
  if (dlg && dlg.showModal) {
    document.querySelectorAll(".zoom").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var im = btn.querySelector("img"); var big = dlg.querySelector("img");
        var set = im.getAttribute("srcset");
        big.src = set ? set.split(",").pop().trim().split(" ")[0] : im.src;
        big.alt = im.alt;
        var cap = btn.parentNode.querySelector("figcaption");
        dlg.querySelector("p").textContent = cap ? cap.textContent : "";
        dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  // 4) Quote form: opens a text (or email) with the details already written. No server needed.
  var form = document.querySelector(".quote-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var via = e.submitter && e.submitter.value === "email" ? "email" : "sms";
      var msg = "Hi, this is " + (f.get("name") || "") + (f.get("town") ? " in " + f.get("town") : "") + ". I'd like a quote" +
        (f.get("service") ? " for " + String(f.get("service")).toLowerCase() : "") + "." + (f.get("details") ? " " + f.get("details") : "");
      if (via === "email") location.href = "mailto:" + form.dataset.email + "?subject=" + encodeURIComponent("Quote request") + "&body=" + encodeURIComponent(msg);
      else location.href = "sms:+1" + form.dataset.phone + "?&body=" + encodeURIComponent(msg);
    });
  }

  // 5) Phone menu: open, close on a tap outside, on Escape and after picking a section.
  var nb = document.querySelector(".nav-btn"), nv = document.getElementById("site-nav");
  if (nb && nv) {
    var setNav = function (on) { nv.classList.toggle("open", on); nb.setAttribute("aria-expanded", String(on)); };
    nb.addEventListener("click", function () { setNav(!nv.classList.contains("open")); });
    nv.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".topbar")) setNav(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nv.classList.contains("open")) { setNav(false); nb.focus(); } });
  }
})();
