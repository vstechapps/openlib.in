# OpenLib DocsView

`docsview.js` exposes `window.DocsView`. Load the Elevate theme CSS first so the generated `.sidenav` and `.main-content` use its styles.

```html
<link rel="stylesheet" href="https://openlib.in/themes/elevate/elevate.min.css">
<div id="docs"></div>
<script src="https://openlib.in/views/docsview/docsview.min.js"></script>
<script>
  DocsView.init("#docs");
  DocsView.load([
    { name: "Overview", url: "https://example.com/overview.html" },
    { name: "Typography", url: "https://example.com/typography.md" }
  ]).catch(console.error);
</script>
```

`init(selector): DocsView` creates the collapsible sidenav and content area inside the selected element. `load(views): Promise<void>` creates one navigation item per view and loads the first view. Selecting another item fetches and displays its content. URLs ending in `.html` are displayed as HTML; URLs ending in `.md` are rendered to HTML with `MDX.renderPreview`, loading the MDX bundle on demand when needed.

## TypeScript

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

The page containing DocsView must have permission to fetch each view URL through CORS. Loaded pages may include scripts; those scripts execute in the host page. Only load HTML from sources you trust.
