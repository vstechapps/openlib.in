# OpenLib CardView

`cardview.js` exposes `window.CardView` and renders cards with the Elevate theme's grid, card, badge, and button classes. Load the Elevate CSS before using it.

```html
<link rel="stylesheet" href="https://openlib.in/themes/elevate/elevate.min.css">
<div id="cards"></div>
<script src="https://openlib.in/views/cardview/cardview.min.js"></script>
<script>
  CardView.init("#cards");
  CardView.load([
    {
      title: "Angular",
      image: "https://example.com/angular.svg",
      description: "Build dynamic web applications with Angular and TypeScript.",
      labels: ["Frontend"],
      actions: [{ name: "Open", url: "https://example.com/angular" }]
    }
  ]);
</script>
```

`init(selector): CardView` adds Elevate's `p-md` padding to the selected outer element and creates a responsive three-column grid inside it. `load(cards): void` replaces the current cards. Each card requires a title; image, description, labels, and actions are optional. `labels` accepts a string or an array of strings. `actions` is an array of `{ name, url }` links.

## TypeScript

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
