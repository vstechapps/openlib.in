# OpenLib DocsView

`docsview.js` exposes the browser global `DocsView` and creates a collapsible documentation view using Elevate theme classes.

## Load Library

```html
<link rel="stylesheet" href="https://openlib.in/themes/elevate/elevate.min.css">
<div id="docs"></div>
<script src="https://openlib.in/scripts/docsview/docsview.min.js"></script>
```

## Usage

Initialize DocsView with a container selector and provide an array of pages with unique IDs, names, and URLs:

```js
DocsView.init("#docs");
DocsView.load([
  { id: "overview", name: "Overview", url: "https://example.com/overview.html" },
  { id: "typography", name: "Typography", url: "https://example.com/typography.md" }
]).catch(console.error);
```

Open the host page with `?id=typography` to load and highlight that page. Selecting a page in the sidebar updates the `id` query parameter; browser back and forward restore the corresponding selection.

## Examples

### Load Markdown and HTML pages

```js
const pages = [
  { id: "guide", name: "Guide", url: "https://example.com/guide.md" },
  { id: "api", name: "API", url: "https://example.com/api.html" }
];

await DocsView.load(pages);
```

### Replace the navigation with another set of pages

```js
await DocsView.load([
  { id: "getting-started", name: "Getting Started", url: "https://example.com/getting-started.md" },
  { id: "reference", name: "Reference", url: "https://example.com/reference.html" }
]);
```

## Reference

| Method | Signature | Use |
|---|---|---|
| `init` | `(selector: string) => DocsViewApi` | Create the sidebar and content area inside the selected element. |
| `load` | `(views: DocsViewPage[]) => Promise<void>` | Replace the navigation and load the first page. |

Each page has a unique `id` used for deep links, a `name` shown in the navigation, and a `url` to fetch. The host page's `id` query parameter selects the matching entry. URLs ending in `.html` are displayed as HTML; URLs ending in `.md` are rendered with `MDX.renderPreview`.

## TypeScript Interfaces

```ts
export interface DocsViewPage {
  id: string;
  name: string;
  url: string;
}

export interface DocsViewApi {
  init(selector: string): DocsViewApi;
  load(views: DocsViewPage[]): Promise<void>;
}

declare global {
  interface Window {
    DocsView: DocsViewApi;
  }
}
```

## Prerequisites / Notes

- Load the Elevate theme stylesheet before using DocsView.
- Each page URL must allow cross-origin fetches from the host page.
- Markdown pages load the MDX bundle on demand if `MDX.renderPreview` is not already available.
- Scripts in fetched HTML execute in the host page. Only load documentation from sources you trust.
