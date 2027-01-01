(function (global) {
  let container = null;
  let sidebar = null;
  let menu = null;
  let mainContent = null;
  let breadcrumbPage = null;
  let pageContent = null;
  let views = [];
  let requestId = 0;
  const pageCache = new Map();
  const MDX_SCRIPT_URL = "https://openlib.in/scripts/mdx/mdx.min.js";
  let mdxPromise = null;

  function init(selector) {
    if (typeof selector !== "string" || !selector.trim()) {
      throw new TypeError("DocsView.init requires a container selector.");
    }

    try {
      container = document.querySelector(selector);
    } catch (error) {
      throw new Error(`Invalid DocsView container selector: ${selector}`, { cause: error });
    }
    if (!container) {
      throw new Error(`DocsView container not found: ${selector}`);
    }

    const root = document.createElement("div");
    root.className = "docs-view";
    root.innerHTML = `
      <aside class="sidenav" aria-label="Documentation navigation">
        <button class="expand-btn" type="button" aria-label="Collapse navigation" aria-expanded="true">«</button>
        <nav class="menu side-nav" aria-label="Documentation pages"></nav>
      </aside>
      <main class="main-content">
        <nav class="breadcrumb text-subtitle" aria-label="Breadcrumb">
          <a href="https://openlib.in" class="docs-view-brand"></a>
          <span class="breadcrumb-separator">/</span>
          <span aria-current="page"></span>
        </nav>
        <article class="docs-view-content" aria-live="polite" aria-busy="false"></article>
      </main>
    `;
    container.replaceChildren(root);

    sidebar = root.querySelector(".sidenav");
    menu = root.querySelector(".menu");
    mainContent = root.querySelector(".main-content");
    breadcrumbPage = root.querySelector('[aria-current="page"]');
    pageContent = root.querySelector(".docs-view-content");
    root.querySelector(".docs-view-brand").textContent = document.title.trim() || "Docs";

    root.querySelector(".expand-btn").addEventListener("click", (event) => {
      const button = event.currentTarget;
      const collapsed = sidebar.classList.toggle("collapsed");
      mainContent.classList.toggle("collapsed", collapsed);
      button.setAttribute("aria-expanded", String(!collapsed));
      button.setAttribute(
        "aria-label",
        collapsed ? "Expand navigation" : "Collapse navigation"
      );
      button.textContent = collapsed ? "»" : "«";
    });

    menu.addEventListener("click", (event) => {
      const button = event.target.closest?.("button[data-view-index]");
      if (!button || !menu.contains(button)) return;
      selectView(Number(button.dataset.viewIndex), true).catch((error) => {
        console.error("Failed to load documentation view:", error);
      });
    });

    global.removeEventListener("popstate", handlePopState);
    global.addEventListener("popstate", handlePopState);

    pageContent.addEventListener("submit", (event) => {
      event.preventDefault();
    });

    views = [];
    requestId += 1;
    return api;
  }

  function validateViews(input) {
    if (!Array.isArray(input)) {
      throw new TypeError("DocsView.load expects an array of { id, name, url } views.");
    }

    const ids = new Set();
    return input.map((view, index) => {
      if (!view || typeof view.id !== "string" || !view.id.trim() ||
          typeof view.name !== "string" || !view.name.trim() ||
          typeof view.url !== "string" || !view.url.trim()) {
        throw new TypeError(`View at index ${index} must have a non-empty id, name, and url.`);
      }

      const id = view.id.trim();
      if (ids.has(id)) {
        throw new TypeError(`View id "${id}" is duplicated.`);
      }
      ids.add(id);

      let url;
      try {
        url = new URL(view.url, document.baseURI);
      } catch (error) {
        throw new TypeError(`Invalid URL for view "${view.name}": ${view.url}`, { cause: error });
      }
      if (!["http:", "https:"].includes(url.protocol)) {
        throw new TypeError(`View "${view.name}" must use an HTTP or HTTPS URL.`);
      }

      return { id, name: view.name.trim(), url: url.href };
    });
  }

  function setMessage(message, isError = false) {
    const wrapper = document.createElement("div");
    wrapper.className = "theme-elevate";
    wrapper.style.padding = "1.2rem";
    wrapper.style.margin = "0.5rem";

    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    if (isError) paragraph.setAttribute("role", "alert");
    wrapper.appendChild(paragraph);
    pageContent.replaceChildren(wrapper);
  }

  function updateNavigation(activeIndex) {
    Array.from(menu.children).forEach((button, index) => {
      const active = index === activeIndex;
      button.classList.toggle("active", active);
      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });
    breadcrumbPage.textContent = views[activeIndex].name;
  }

  function loadMDX() {
    if (global.MDX && typeof global.MDX.renderPreview === "function") {
      return Promise.resolve(global.MDX);
    }
    if (!mdxPromise) {
      mdxPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = MDX_SCRIPT_URL;
        script.async = true;
        script.addEventListener("load", () => {
          if (global.MDX && typeof global.MDX.renderPreview === "function") {
            resolve(global.MDX);
          } else {
            reject(new Error("MDX loaded without exposing MDX.renderPreview."));
          }
        }, { once: true });
        script.addEventListener("error", () => {
          reject(new Error(`Failed to load ${MDX_SCRIPT_URL}`));
        }, { once: true });
        document.head.appendChild(script);
      });
    }
    return mdxPromise;
  }

  function sanitizeMarkup(parsedDocument, baseUrl) {
    const blockedTags = new Set(["iframe", "object", "embed", "base", "link", "meta", "style"]);
    const urlAttributes = new Set(["href", "src", "poster", "cite", "action", "formaction"]);

    Array.from(parsedDocument.body.querySelectorAll("*")).forEach((element) => {
      if (blockedTags.has(element.tagName.toLowerCase())) {
        element.remove();
        return;
      }

      Array.from(element.attributes).forEach((attribute) => {
        const name = attribute.name.toLowerCase();
        if (name.startsWith("on") || name === "style" || name === "srcdoc" ||
            name === "srcset" || name === "nonce") {
          element.removeAttribute(attribute.name);
          return;
        }
        if (!urlAttributes.has(name)) return;

        if (name === "href" && attribute.value.trim().startsWith("#")) {
          return;
        }

        try {
          const url = new URL(attribute.value, baseUrl);
          const isLink = name === "href";
          const allowedProtocols = isLink
            ? ["http:", "https:", "mailto:", "tel:"]
            : ["http:", "https:"];
          if (!allowedProtocols.includes(url.protocol)) {
            element.removeAttribute(attribute.name);
          } else {
            element.setAttribute(attribute.name, url.href);
          }
        } catch {
          element.removeAttribute(attribute.name);
        }
      });
    });

    return parsedDocument.body.innerHTML;
  }

  async function runPageScripts(baseUrl) {
    const scripts = Array.from(pageContent.querySelectorAll("script"));
    for (const originalScript of scripts) {
      const script = document.createElement("script");
      Array.from(originalScript.attributes).forEach((attribute) => {
        if (!attribute.name.toLowerCase().startsWith("on")) {
          script.setAttribute(attribute.name, attribute.value);
        }
      });

      if (script.hasAttribute("src")) {
        script.src = new URL(script.getAttribute("src"), baseUrl).href;
      } else {
        script.textContent = originalScript.textContent;
      }

      const externalOrModule = script.hasAttribute("src") ||
        script.type === "module";
      if (externalOrModule) {
        await new Promise((resolve, reject) => {
          script.addEventListener("load", resolve, { once: true });
          script.addEventListener("error", () => {
            reject(new Error(`Failed to load documentation script: ${script.src || "inline module"}`));
          }, { once: true });
          originalScript.replaceWith(script);
        });
      } else {
        originalScript.replaceWith(script);
      }
    }
  }

  function getViewIndexFromLocation() {
    const id = new URL(global.location.href).searchParams.get("id");
    const index = views.findIndex((view) => view.id === id);
    return index === -1 ? 0 : index;
  }

  function handlePopState() {
    if (views.length === 0) return;
    selectView(getViewIndexFromLocation()).catch((error) => {
      console.error("Failed to load documentation view:", error);
    });
  }

  async function selectView(index, updateLocation = false) {
    if (!container) {
      throw new Error("Call DocsView.init(containerSelector) before selecting a view.");
    }
    if (!Number.isInteger(index) || index < 0 || index >= views.length) {
      throw new RangeError(`Unknown DocsView index: ${index}`);
    }

    const view = views[index];
    if (updateLocation && new URL(global.location.href).searchParams.get("id") !== view.id) {
      const url = new URL(global.location.href);
      url.searchParams.set("id", view.id);
      global.history.pushState({ docsViewId: view.id }, "", url);
    }

    const currentRequest = ++requestId;
    updateNavigation(index);
    pageContent.setAttribute("aria-busy", "true");
    setMessage(`Loading ${view.name}...`);

    try {
      let html = pageCache.get(view.url);
      let responseUrl = view.url;
      if (html === undefined) {
        const response = await fetch(view.url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} ${response.statusText}`);
        }
        html = await response.text();
        responseUrl = response.url || view.url;
        pageCache.set(view.url, { html, responseUrl });
      } else {
        responseUrl = html.responseUrl;
        html = html.html;
      }
      if (currentRequest !== requestId) return;

      if (new URL(view.url).pathname.toLowerCase().endsWith(".md")) {
        const mdx = await loadMDX();
        html = mdx.renderPreview(html,"pdf","elevate");
      }
      if (currentRequest !== requestId) return;

      const parsedDocument = new DOMParser().parseFromString(html, "text/html");
      html = sanitizeMarkup(parsedDocument, responseUrl);
      pageContent.innerHTML = "<div style=\"padding: 1.2rem;margin: 0.5rem;\" class=\"theme-elevate\">" + html + "</div>";
      await runPageScripts(responseUrl);
      if (currentRequest === requestId) {
        pageContent.setAttribute("aria-busy", "false");
      }
    } catch (error) {
      if (currentRequest === requestId) {
        pageContent.setAttribute("aria-busy", "false");
        setMessage(
          `Could not load "${view.name}". Check the URL, network access, and cross-origin permissions. ${error.message}`,
          true
        );
      }
      throw error;
    }
  }

  async function load(input) {
    if (!container) {
      throw new Error("Call DocsView.init(containerSelector) before DocsView.load(views).");
    }

    views = validateViews(input);
    requestId += 1;
    menu.replaceChildren();

    views.forEach((view, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "link";
      button.dataset.viewIndex = String(index);
      button.textContent = view.name;
      menu.appendChild(button);
    });

    if (views.length === 0) {
      breadcrumbPage.textContent = "";
      pageContent.setAttribute("aria-busy", "false");
      pageContent.replaceChildren();
      return;
    }

    await selectView(getViewIndexFromLocation());
  }

  const api = { init, load };
  global.DocsView = Object.assign(global.DocsView || {}, api);
})(window);