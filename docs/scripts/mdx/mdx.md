# OpenLib MDX

The MDX browser library exposes `MDX` for rendering Markdown previews, splitting slide content, and resolving images selected from a local folder.

## Load Library

```html
<link rel="stylesheet" href="https://openlib.in/themes/mdx/mdx.min.css">
<script src="https://openlib.in/scripts/mdx/mdx.min.js"></script>
```

## Usage

Render Markdown to sanitized HTML and add it to a preview container:

```js
const markdown = "# Hello\n\nThis is **Markdown**.";
const html = MDX.renderPreview(markdown);
document.querySelector("#preview").innerHTML = html;
```

## Examples

### Render a themed slide preview

```js
const slideHtml = MDX.renderPreview(
  "# First slide\n\n---\n\n# Second slide",
  "ppt",
  "elevate"
);
document.querySelector("#preview").innerHTML = slideHtml;
```

### Register images from a selected folder

```html
<input id="markdown-files" type="file" webkitdirectory multiple>
<div id="preview"></div>
```

```js
document.querySelector("#markdown-files").addEventListener("change", (event) => {
  const result = MDX.registerFolderFiles(event.currentTarget.files);
  console.log(`Registered ${result.imageCount} images.`);

  const html = MDX.renderPreview("![Cover](images/cover.png)");
  document.querySelector("#preview").innerHTML = html;
});
```

## Reference

| Method | Signature | Use |
|---|---|---|
| `renderPreview` | `(markdown: string, mode?: string, theme?: string) => string` | Render sanitized Markdown as HTML. Use mode `"ppt"` for slide output and a supported theme name to add theme classes. |
| `splitSlides` | `(markdown: string) => string[]` | Split Markdown into slides using horizontal rules or headings. |
| `registerFolderFiles` | `(files: FileList) => { imageCount: number; fileCount: number }` | Register images from a selected folder so Markdown image references can resolve to local object URLs. |
| `imageCount` | `() => number` | Return the number of registered image path aliases. |

## TypeScript Interfaces

```ts
export interface MDXApi {
  renderPreview(markdown: string, mode?: string, theme?: string): string;
  splitSlides(markdown: string): string[];
  registerFolderFiles(files: FileList): {
    imageCount: number;
    fileCount: number;
  };
  imageCount(): number;
}

declare global {
  interface Window {
    MDX: MDXApi;
  }
}
```

## Prerequisites / Notes

- Load `mdx.min.css` when using the MDX preview themes.
- The library bundles Marked and DOMPurify; `renderPreview` returns sanitized HTML.
- Supported preview themes include `classic`, `executive`, `warm`, `dark`, `ocean`, `forest`, `midnight`, `lavender`, `graphite`, `rose`, and `elevate`.
