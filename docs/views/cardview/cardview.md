# OpenLib CardView

`cardview.js` exposes the browser global `window.CardView` and renders cards with Elevate theme classes.

## Load Library

```html
<link rel="stylesheet" href="https://openlib.in/themes/elevate/elevate.min.css">
<div id="cards"></div>
<script src="https://openlib.in/views/cardview/cardview.min.js"></script>
```

## Usage

Initialize CardView with a container selector and load card data:

```js
CardView.init("#cards");
CardView.load([
  {
    title: "Angular",
    description: "Build dynamic web applications."
  }
]);
```

## Examples

### Cards with images, labels, and actions

```js
CardView.load([
  {
    title: "Angular",
    image: "https://example.com/angular.svg",
    description: "Build dynamic web applications with Angular and TypeScript.",
    labels: ["Frontend", "TypeScript"],
    actions: [{ name: "Open", url: "https://example.com/angular" }]
  },
  {
    title: "OpenLib",
    description: "Reusable libraries for browser projects.",
    labels: "Libraries",
    actions: [
      { name: "Documentation", url: "https://openlib.in/" }
    ]
  }
]);
```

## Reference

| Method / Property | Signature | Use |
|---|---|---|
| `init` | `(selector: string) => CardViewApi` | Add outer padding and create a responsive three-column grid inside the selected element. |
| `load` | `(cards: CardViewCard[]) => void` | Replace the current cards. |
| `title` | `string` | Required card heading. |
| `image` | `string` | Optional image URL. |
| `description` | `string` | Optional card description. |
| `labels` | `string \| string[]` | Optional label or labels. |
| `actions` | `CardViewAction[]` | Optional action links. |

## TypeScript Interfaces

```ts
export interface CardViewAction {
  name: string;
  url: string;
}

export interface CardViewCard {
  title: string;
  image?: string;
  description?: string;
  labels?: string | string[];
  actions?: CardViewAction[];
}

export interface CardViewApi {
  init(selector: string): CardViewApi;
  load(cards: CardViewCard[]): void;
}

declare global {
  interface Window {
    CardView: CardViewApi;
  }
}
```

## Prerequisites / Notes

- Load the Elevate theme stylesheet before using CardView.
- `init()` adds Elevate's `p-md` class to the selected outer container.
- Action URLs must use HTTP or HTTPS; unsafe URLs are rejected.
