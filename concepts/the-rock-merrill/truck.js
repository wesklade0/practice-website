// The Rock concept: food truck section.
// Reads window.FOOD_TRUCK from food-truck.js. The demo owner page saves
// edits to this browser only (localStorage), to show how easy updates would be.
(function () {
  var KEY = "rock-food-truck-demo";
  var base = window.FOOD_TRUCK || { here: false, menu: [] };

  function load() {
    try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {}
    return JSON.parse(JSON.stringify(base));
  }
  var data = load();

  var sec = document.getElementById("truck");
  var navLink = document.querySelector("[data-truck-link]");
  function text(id, v) { var el = document.getElementById(id); el.textContent = v || ""; el.hidden = !v; }

  function render() {
    sec.hidden = !data.here;
    if (navLink) navLink.hidden = !data.here;
    text("truck-name", data.name);
    text("truck-when", data.when);
    text("truck-note", data.note);
    var ul = document.getElementById("truck-menu");
    ul.innerHTML = "";
    (data.menu || []).forEach(function (m) {
      if (!m.item) return;
      var li = document.createElement("li");
      var top = document.createElement("div"); top.className = "tm-top";
      var b = document.createElement("b"); b.textContent = m.item;
      var dots = document.createElement("span"); dots.className = "tm-dots";
      var p = document.createElement("span"); p.className = "tm-price";
      p.textContent = m.price ? "$" + String(m.price).replace(/^\$/, "") : "";
      top.appendChild(b); top.appendChild(dots); top.appendChild(p);
      li.appendChild(top);
      if (m.desc) { var d = document.createElement("small"); d.textContent = m.desc; li.appendChild(d); }
      ul.appendChild(li);
    });
    if (data.here) sec.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  // ---- Owner demo panel ----
  var panel = document.getElementById("owner");
  var menuBox = document.getElementById("o-menu");
  function row(m) {
    var r = document.createElement("div"); r.className = "o-row";
    [["item", "Item"], ["price", "$"], ["desc", "Description"]].forEach(function (f) {
      var i = document.createElement("input"); i.type = "text"; i.placeholder = f[1];
      i.value = m[f[0]] || ""; i.dataset.k = f[0]; i.setAttribute("aria-label", f[1]);
      r.appendChild(i);
    });
    var x = document.createElement("button"); x.type = "button"; x.className = "o-del"; x.textContent = "Remove";
    x.addEventListener("click", function () { r.remove(); });
    r.appendChild(x);
    menuBox.appendChild(r);
  }
  function fill() {
    document.getElementById("o-here").checked = !!data.here;
    document.getElementById("o-name").value = data.name || "";
    document.getElementById("o-when").value = data.when || "";
    document.getElementById("o-note").value = data.note || "";
    menuBox.innerHTML = "";
    (data.menu || []).forEach(row);
  }
  function open() { fill(); panel.hidden = false; document.body.style.overflow = "hidden"; document.getElementById("o-here").focus(); }
  function close() { panel.hidden = true; document.body.style.overflow = ""; }

  document.querySelectorAll("[data-owner-open]").forEach(function (b) { b.addEventListener("click", open); });
  document.querySelectorAll("[data-owner-close]").forEach(function (b) { b.addEventListener("click", close); });
  panel.addEventListener("click", function (e) { if (e.target === panel) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });
  document.getElementById("o-add").addEventListener("click", function () { row({}); menuBox.lastChild.querySelector("input").focus(); });
  document.getElementById("o-save").addEventListener("click", function () {
    data = {
      here: document.getElementById("o-here").checked,
      name: document.getElementById("o-name").value.trim(),
      when: document.getElementById("o-when").value.trim(),
      note: document.getElementById("o-note").value.trim(),
      menu: Array.prototype.map.call(menuBox.querySelectorAll(".o-row"), function (r) {
        var m = {}; r.querySelectorAll("input").forEach(function (i) { m[i.dataset.k] = i.value.trim(); }); return m;
      }).filter(function (m) { return m.item; })
    };
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    render(); close();
    if (data.here) sec.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("o-reset").addEventListener("click", function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    data = JSON.parse(JSON.stringify(base)); fill(); render();
  });

  render();
})();
