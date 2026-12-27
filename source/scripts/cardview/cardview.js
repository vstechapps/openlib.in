(function (global) {
  let container = null;

  function init(selector) {
    if (typeof selector !== "string" || !selector.trim()) {
      throw new TypeError("CardView.init requires a container selector.");
    }

    try {
      container = document.querySelector(selector);
    } catch (error) {
      throw new Error(`Invalid CardView container selector: ${selector}`, { cause: error });
    }
    if (!container) {
      throw new Error(`CardView container not found: ${selector}`);
    }

    container.classList.add("p-md");
    const grid = document.createElement("div");
    grid.className = "grid grid-3";
    container.replaceChildren(grid);
    container = grid;
    return api;
  }

  function resolveUrl(value, description) {
    if (typeof value !== "string" || !value.trim()) {
      throw new TypeError(`${description} must be a non-empty URL.`);
    }

    const input = value.trim();
    const looksLikeHostname = /^[\w-]+(?:\.[\w-]+)+(?:[/?#:]|$)/.test(input);
    const candidate = looksLikeHostname
      ? `https://${input}`
      : /^[a-z][a-z\d+.-]*:/i.test(input)
        ? input
        : new URL(input, document.baseURI).href;

    let url;
    try {
      url = new URL(candidate, document.baseURI);
    } catch (error) {
      throw new TypeError(`${description} is invalid: ${value}`, { cause: error });
    }
    if (!["http:", "https:"].includes(url.protocol)) {
      throw new TypeError(`${description} must use an HTTP or HTTPS URL.`);
    }
    return url.href;
  }

  function normalizeCards(input) {
    if (!Array.isArray(input)) {
      throw new TypeError("CardView.load expects an array of cards.");
    }

    return input.map((card, index) => {
      if (!card || typeof card.title !== "string" || !card.title.trim()) {
        throw new TypeError(`Card at index ${index} must have a non-empty title.`);
      }
      if (card.description !== undefined && typeof card.description !== "string") {
        throw new TypeError(`Description for card "${card.title}" must be a string.`);
      }
      if (card.image !== undefined && card.image !== "") {
        card = { ...card, image: resolveUrl(card.image, `Image for card "${card.title}"`) };
      }

      const labels = card.labels === undefined || card.labels === ""
        ? []
        : Array.isArray(card.labels)
          ? card.labels
          : [card.labels];
      if (labels.some((label) => typeof label !== "string" || !label.trim())) {
        throw new TypeError(`Labels for card "${card.title}" must be non-empty strings.`);
      }

      const actions = card.actions === undefined ? [] : card.actions;
      if (!Array.isArray(actions)) {
        throw new TypeError(`Actions for card "${card.title}" must be an array.`);
      }
      const normalizedActions = actions.map((action, actionIndex) => {
        if (!action || typeof action.name !== "string" || !action.name.trim()) {
          throw new TypeError(`Action ${actionIndex} for card "${card.title}" must have a name.`);
        }
        return {
          name: action.name.trim(),
          url: resolveUrl(action.url, `URL for action "${action.name}"`),
        };
      });

      return {
        title: card.title.trim(),
        image: card.image || "",
        description: card.description || "",
        labels: labels.map((label) => label.trim()),
        actions: normalizedActions,
      };
    });
  }

  function createCard(data) {
    const card = document.createElement("article");
    card.className = "card card-interactive";

    const header = document.createElement("header");
    header.className = "card-header";
    const headingGroup = document.createElement("div");
    headingGroup.className = "cluster";

    if (data.image) {
      const image = document.createElement("img");
      image.className = "card-view-image";
      image.src = data.image;
      image.alt = `${data.title} logo`;
      image.width = 64;
      image.height = 64;
      image.loading = "lazy";
      image.decoding = "async";
      image.style.objectFit = "contain";
      headingGroup.appendChild(image);
    }

    const title = document.createElement("h3");
    title.textContent = data.title;
    headingGroup.appendChild(title);

    data.labels.forEach((label) => {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = label;
      headingGroup.appendChild(badge);
    });
    header.appendChild(headingGroup);
    card.appendChild(header);

    const body = document.createElement("div");
    body.className = "card-body";
    if (data.description) {
      const description = document.createElement("p");
      description.className = "secondary";
      description.textContent = data.description;
      body.appendChild(description);
    }
    card.appendChild(body);

    if (data.actions.length > 0) {
      const footer = document.createElement("footer");
      footer.className = "card-footer";
      const actionGroup = document.createElement("div");
      actionGroup.className = "cluster";
      actionGroup.style.marginLeft = "auto";

      data.actions.forEach((action) => {
        const link = document.createElement("a");
        link.className = "btn btn-primary";
        link.href = action.url;
        link.textContent = action.name;
        actionGroup.appendChild(link);
      });

      footer.appendChild(actionGroup);
      card.appendChild(footer);
    }

    return card;
  }

  function load(input) {
    if (!container) {
      throw new Error("Call CardView.init(containerSelector) before CardView.load(cards).");
    }

    const cards = normalizeCards(input);
    const fragment = document.createDocumentFragment();
    cards.forEach((card) => fragment.appendChild(createCard(card)));
    container.replaceChildren(fragment);
  }

  const api = { init, load };
  global.CardView = Object.assign(global.CardView || {}, api);
})(window);
