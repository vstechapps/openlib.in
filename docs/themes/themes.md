# OpenLib Themes

OpenLib provides stylesheets for its Elevate component framework and MDX preview output.

## Load Library

Include the theme stylesheet in the document head:

```html
<link rel="stylesheet" href="https://openlib.in/themes/elevate/elevate.min.css">
```

For Markdown preview styling, load the MDX stylesheet too:

```html
<link rel="stylesheet" href="https://openlib.in/themes/mdx/mdx.min.css">
```

## Usage

After loading Elevate CSS, use its classes in page markup:

```html
<article class="card">
  <div class="card-body">
    <span class="badge badge-primary">Getting started</span>
    <h2>Welcome</h2>
    <p>Build a consistent interface with Elevate components.</p>
    <button class="btn btn-primary" type="button">Continue</button>
  </div>
</article>
```

## Examples

### Combine Elevate with a DocsView page

```html
<link rel="stylesheet" href="https://openlib.in/themes/elevate/elevate.min.css">
<div id="docs"></div>
<script src="https://openlib.in/scripts/docsview/docsview.min.js"></script>
<script>
  DocsView.init("#docs");
  DocsView.load([
    { name: "Overview", url: "https://openlib.in/themes/elevate/pages/overview.html" },
    { name: "Cards", url: "https://openlib.in/themes/elevate/pages/cards.html" }
  ]).catch(console.error);
</script>
```

## Reference

| Theme | Purpose | Stylesheet | Documentation |
|---|---|---|---|
| Elevate | Typography, layout, navigation, cards, forms, badges, and learning/gamification components. | [elevate.min.css](https://openlib.in/themes/elevate/elevate.min.css) | [Elevate showcase](https://openlib.in/themes/elevate/) |
| MDX | Styling for Markdown and themed MDX preview output. | [mdx.min.css](https://openlib.in/themes/mdx/mdx.min.css) | [MDX library guide](https://openlib.in/scripts/mdx/mdx.md) |

The [Elevate showcase](https://openlib.in/themes/elevate/) has pages for [Overview](https://openlib.in/themes/elevate/pages/overview.html), [Typography](https://openlib.in/themes/elevate/pages/typography.html), [Navigation](https://openlib.in/themes/elevate/pages/navigation.html), [Buttons](https://openlib.in/themes/elevate/pages/buttons.html), [Cards](https://openlib.in/themes/elevate/pages/cards.html), [Forms](https://openlib.in/themes/elevate/pages/forms.html), [Badges](https://openlib.in/themes/elevate/pages/badges.html), [Learning Path](https://openlib.in/themes/elevate/pages/learning-path.html), [Progress Bar](https://openlib.in/themes/elevate/pages/progress-bar.html), [Leaderboard](https://openlib.in/themes/elevate/pages/leaderboard.html), [Mastery Ring](https://openlib.in/themes/elevate/pages/mastery-ring.html), [Gamification](https://openlib.in/themes/elevate/pages/gamification.html), [CryptoJS](https://openlib.in/themes/elevate/pages/crypto-js.html), [HTML Editor](https://openlib.in/themes/elevate/pages/editor.html), and [Full Reference](https://openlib.in/themes/elevate/pages/full-reference.html).

## TypeScript Interfaces

```ts
export interface OpenLibThemeEntry {
  name: string;
  description: string;
  stylesheetUrl: string;
  documentationUrl: string;
}
```

## Prerequisites / Notes

- Theme files are CSS stylesheets and do not require a JavaScript framework.
- Load `mdx.min.css` when using MDX preview theme classes.
- Elevate is the stylesheet dependency for CardView and DocsView.
