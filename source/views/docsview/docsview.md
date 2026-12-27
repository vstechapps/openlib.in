# OpenLib DocsView

`docsview.js` exposes the browser global `window.DocsView` and creates a collapsible documentation view using Elevate theme classes.

## Load Library

```html
<link rel="stylesheet" href="https://openlib.in/themes/elevate/elevate.min.css">
<div id="docs"></div>
<script src="https://openlib.in/views/docsview/docsview.min.js"></script>
```

## Usage

Initialize DocsView with a container selector and provide an array of named page URLs:

```js
DocsView.init("#docs");
DocsView.load([
  { name: "Overview", url: "https://example.com/overview.html" },
  { name: "Typography", url: "https://example.com/typography.md" }
]).catch(console.error);
```

## Examples

### Load Markdown and HTML pages

```js
const pages = [
  { name: "Guide", url: "https://example.com/guide.md" },
  { name: "API", url: "https://example.com/api.html" }
];

await DocsView.load(pages);
```

### Replace the navigation with another set of pages

```js
await DocsView.load([
  { name: "Getting Started", url: "https://example.com/getting-started.md" },
  { name: "Reference", url: "https://example.com/reference.html" }
]);
```

## Reference

| Method | Signature | Use |
|---|---|---|
| `init` | `(selector: string) => DocsViewApi` | Create the sidebar and content area inside the selected element. |
| `load` | `(views: DocsViewPage[]) => Promise<void>` | Replace the navigation and load the first page. |

Each page has a `name` shown in the navigation and a `url` to fetch. URLs ending in `.html` are displayed as HTML; URLs ending in `.md` are rendered with `MDX.renderPreview`.

## TypeScript Interfaces

```ts
export interface DocsViewPage {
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
