(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  all(".more-book").forEach((button) => {
    button.onclick = () => {
      const expanded = button.getAttribute("aria-expanded") !== "true";
      document
        .getElementById(button.getAttribute("aria-controls"))
        .classList.toggle("expanded", expanded);
      button.setAttribute("aria-expanded", expanded);
      button.textContent = expanded ? "Read less" : "… read more";
    };
  });
  const root = document.documentElement;
  function theme() {
    const dark = root.dataset.theme === "dark";
    document.querySelector('meta[name="theme-color"]').content = dark
      ? "#0b1326"
      : "#ffffff";
    $("#theme").setAttribute("aria-pressed", dark);
    $("#theme").title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
  theme();
  $("#theme").onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    theme();
    try {
      localStorage.setItem("portfolio-theme", root.dataset.theme);
    } catch {}
  };
  function menu(open) {
    $("#nav").classList.toggle("open", open);
    $("#menu").setAttribute("aria-expanded", open);
  }
  $("#menu").onclick = () => menu(!$("#nav").classList.contains("open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#nav").classList.contains("open")) {
      menu(false);
      $("#menu").focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#menu")) menu(false);
  });

  const current = $("#nav a[aria-current]");
  const contact = $('#nav a[href="#contact"]');
  if (current && contact) {
    const highlight = () => {
      const active = location.hash === "#contact" ? contact : current;
      [current, contact].forEach((a) => {
        if (a === active) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    };
    window.addEventListener("hashchange", highlight);
    highlight();
  }
  if ($("#up"))
    $("#up").onclick = () => {
      if (["#contact", "#selected-work"].includes(location.hash)) {
        history.replaceState(null, "", location.pathname + location.search);
        window.dispatchEvent(new Event("hashchange"));
      }
      window.scrollTo(0, 0);
      $(".brand").focus({ preventScroll: true });
    };

  const query = $("#query");
  if (query) {
    const cards = all("#archive .result").map((element) => ({
      element,
      currentPage: !element.hidden,
      text: (
        element.textContent +
        " " +
        element.dataset.keywords
      ).toLowerCase(),
    }));
    const pagination = $(".pagination");
    const elsewhere = $(".elsewhere");
    const search = () => {
      const q = query.value.trim().toLowerCase();
      const terms = q.split(/\s+/);
      let matches = 0;
      for (const { element, currentPage, text } of cards) {
        element.hidden = q
          ? !terms.every((term) => text.includes(term))
          : !currentPage;
        if (!element.hidden) matches++;
      }
      $("#empty").hidden = matches > 0;
      if (pagination) pagination.hidden = Boolean(q);
      if (elsewhere) elsewhere.hidden = Boolean(q);
    };
    query.value = new URLSearchParams(location.search).get("q") || "";
    query.addEventListener("input", search);
    $("#clear").onclick = () => {
      query.value = "";
      search();
      query.focus();
    };
    search();
  }
  if (!$("#manual")) return;
  const address = $("#manual").value;
  all(".copyEmail").forEach((btn) => {
    let reset;
    btn.onclick = async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(address);
        copied = true;
      } catch {
        const temp = document.createElement("textarea");
        temp.value = address;
        temp.readOnly = true;
        temp.style.cssText = "position:fixed;left:0;top:0;opacity:0";
        document.body.append(temp);
        temp.select();
        try {
          copied = document.execCommand("copy");
        } catch {}
        temp.remove();
        btn.focus({ preventScroll: true });
      }
      if (!copied) {
        $("#copyDialog").showModal();
        $("#manual").select();
        return;
      }
      const label = btn.querySelector("span");
      label.textContent = "Copied!";
      clearTimeout(reset);
      reset = setTimeout(() => (label.textContent = "Copy email"), 2200);
    };
  });
})();
