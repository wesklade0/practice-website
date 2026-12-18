// Allan's Barber Chair concept: the "build your visit" ticket, scroll reveals, and today's hours row.
(function () {
  var form = document.getElementById("menu-board");
  var minEl = document.getElementById("t-min");
  var sayEl = document.getElementById("t-say");
  var copyBtn = document.getElementById("t-copy");

  function joinList(items) {
    if (items.length <= 1) return items.join("");
    return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }

  function update() {
    var total = 0;
    var parts = [];
    var cut = form.querySelector('input[name="cut"]:checked');
    if (cut) {
      total += Number(cut.dataset.min);
      if (cut.value) parts.push(cut.value.charAt(0).toLowerCase() + cut.value.slice(1));
    }
    form.querySelectorAll('input[name="add"]:checked').forEach(function (a) {
      total += Number(a.dataset.min);
      parts.push(a.value);
    });
    if (parts.length && cut && cut.value) parts[0] = "a " + parts[0];
    else if (parts.length) parts[0] = "a " + parts[0];
    minEl.textContent = total;
    minEl.classList.remove("bump");
    void minEl.offsetWidth;
    minEl.classList.add("bump");
    sayEl.textContent = parts.length
      ? "Hi, I'd like to book " + joinList(parts) + "."
      : "Hi, I'd like to come in. When's your next opening?";
  }

  if (form) {
    form.addEventListener("change", update);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    update();
  }

  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(sayEl.textContent).then(function () {
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy what to say"; }, 1600);
      });
    });
  } else if (copyBtn) {
    copyBtn.hidden = true;
  }

  // Highlight today's row in the hours table.
  var rows = document.querySelectorAll(".hours-card tr");
  var day = (new Date().getDay() + 6) % 7; // Monday = 0
  if (rows[day]) rows[day].classList.add("today");

  // Fade sections in as they scroll into view.
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }
})();
