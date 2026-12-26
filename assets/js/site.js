(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const year = $("[data-current-year]");
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = $("[data-menu-button]");
  const menu = $("[data-menu]");

  if (menuButton && menu) {
    menuButton.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
      document.body.classList.toggle("menu-open", isOpen);
    });

    $$("a", menu).forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        document.body.classList.remove("menu-open");
      });
    });
  }

  const currentPage = document.body.dataset.page;
  if (currentPage) {
    $$(`[data-nav-page]`).forEach((link) => {
      link.classList.toggle("is-current", link.dataset.navPage === currentPage);
    });
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".book-description-toggle");

    if (!button) {
      return;
    }

    const descriptionId = button.getAttribute("aria-controls");
    const description = document.getElementById(descriptionId);

    if (!description) {
      return;
    }

    const isExpanded = button.getAttribute("aria-expanded") === "true";

    button.setAttribute("aria-expanded", String(!isExpanded));
    button.textContent = isExpanded ? "… read more" : "show less";
    description.classList.toggle("is-expanded", !isExpanded);
  });

  const articleIndex = $("#article-index");
  const articleGrid = $("[data-article-grid]");
  const archiveExternalWork = $("[data-archive-external-work]");
  const articleSearch = $("[data-article-search]");
  const articleResults = $("[data-article-results]");
  const articleEmpty = $("[data-article-empty]");
  const pagination = $(".pagination");

  if (articleIndex && articleGrid && articleSearch) {
    let articles = [];

    try {
      articles = JSON.parse(articleIndex.textContent);
    } catch (error) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const state = {
      query: params.get("q") || ""
    };
    const initialGridMarkup = articleGrid.innerHTML;

    const escapeHtml = (value = "") =>
      String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

    const articleCard = (article) => {
      const image = article.image
        ? `
          <a class="article-image-link" href="${escapeHtml(article.url)}" aria-label="Read ${escapeHtml(article.title)}">
            <img class="article-image" src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt)}" loading="lazy" width="640" height="400">
          </a>
        `
        : "";

      return `
        <article class="article-card">
          ${image}
          <div class="article-body">
            <div class="eyebrow-row">
              <time datetime="${escapeHtml(article.date)}">${escapeHtml(article.dateLabel)}</time>
            </div>
            <h3><a href="${escapeHtml(article.url)}">${escapeHtml(article.title)}</a></h3>
            <p>${escapeHtml(article.summary)}</p>
          </div>
        </article>
      `;
    };

    const restoreDefaultArticles = () => {
      articleGrid.innerHTML = initialGridMarkup;
      if (archiveExternalWork) archiveExternalWork.hidden = false;
      articleEmpty.hidden = true;
      if (pagination) pagination.hidden = false;
      articleResults.textContent = `${articles.length} article${articles.length === 1 ? "" : "s"}`;
    };

    const renderArticles = () => {
      const normalizedQuery = state.query.trim().toLowerCase();
      if (!normalizedQuery) {
        restoreDefaultArticles();
        return;
      }

      const matches = articles.filter((article) => {
        const articleTopics = [article.category, ...(article.tags || [])];
        const searchableText = [
          article.title,
          article.summary,
          article.category,
          article.contentType,
          ...articleTopics
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(normalizedQuery);
      });

      articleGrid.innerHTML = matches.map(articleCard).join("");
      if (archiveExternalWork) archiveExternalWork.hidden = true;
      articleEmpty.hidden = matches.length !== 0;
      if (pagination) pagination.hidden = true;
      articleResults.textContent = `${matches.length} article${matches.length === 1 ? "" : "s"} found`;
    };

    articleSearch.value = state.query;
    renderArticles();

    articleSearch.addEventListener("input", () => {
      state.query = articleSearch.value;

      renderArticles();
    });

  }
})();

/* Light and night mode */
(() => {
  const root = document.documentElement;
  const nav = document.querySelector(".site-nav");

  if (!nav || nav.querySelector(".theme-toggle")) return;

  const button = document.createElement("button");

  button.type = "button";
  button.className = "theme-toggle";
  button.setAttribute("role", "switch");
  button.setAttribute("aria-label", "Dark mode");
  button.innerHTML = `
    <span class="theme-toggle-thumb" aria-hidden="true">
      <svg class="theme-toggle-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
      </svg>
      <svg class="theme-toggle-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">
        <path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z"/>
        <path d="M17 3v4m-2-2h4"/>
      </svg>
    </span>
  `;

  function applyTheme(theme) {
    root.dataset.theme = theme;

    const isDark = theme === "dark";

    button.setAttribute("aria-checked", String(isDark));

    const label = isDark
      ? "Switch to light mode"
      : "Switch to night mode";

    button.title = label;

    const themeColor = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (themeColor) {
      themeColor.content = isDark ? "#101923" : "#ffffff";
    }
  }

  button.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark"
      ? "light"
      : "dark";

    applyTheme(theme);

    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (error) {
      // Theme still works if storage is unavailable.
    }
  });

  nav.appendChild(button);

  applyTheme(
    root.dataset.theme === "dark" ? "dark" : "light"
  );
})();
