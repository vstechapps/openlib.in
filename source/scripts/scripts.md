# OpenLib Scripts

OpenLib provides browser libraries, reusable views, and Node.js modules. Each linked guide covers the library API and examples.

## Load Library

Load the browser bundle for the feature you need. For example, load Crypto with a regular script:

```html
<script src="https://openlib.in/scripts/crypto/crypto.min.js"></script>
```

Node.js modules are ES modules and can be imported from their published bundle:

```js
import { init, encrypt, decrypt } from "./crypto.min.mjs";
```

## Usage

After loading a browser bundle, use its global API. This example initializes Crypto and encrypts a value:

```js
Crypto.init("your-application-secret");
const encrypted = await Crypto.encrypt({ userId: "user-123" });
```

## Examples

### Listen for speech input

```js
window.addEventListener("message", (event) => {
  if (event.data?.type === Speech.SPEECH_EVENT &&
      event.data.data.action === Speech.EVENT_INPUT) {
    console.log("Recognized text:", event.data.data.text);
  }
});
```

### Use a reusable view

```js
CardView.init("#cards");
CardView.load([
  {
    title: "OpenLib",
    description: "Reusable libraries for browser projects."
  }
]);
```

## Reference

### Browser Libraries

| Library | Purpose | Guide | Bundle |
|---|---|---|---|
| Crypto | Encrypt and decrypt values and structured JSON in the browser. | [Crypto guide](https://openlib.in/scripts/crypto/crypto.md) | [crypto.min.js](https://openlib.in/scripts/crypto/crypto.min.js) |
| Firebase | Firebase Authentication, Firestore, and Analytics wrapper. | [Firebase guide](https://openlib.in/scripts/firebase/firebase.md) | [firebase.min.js](https://openlib.in/scripts/firebase/firebase.min.js) |
| MDX | Render Markdown previews and slide content. | [MDX guide](https://openlib.in/scripts/mdx/mdx.md) | [mdx.min.js](https://openlib.in/scripts/mdx/mdx.min.js) |
| Speech | Convert spoken input to text with browser speech recognition. | [Speech guide](https://openlib.in/scripts/speech/speech.md) | [speech.min.js](https://openlib.in/scripts/speech/speech.min.js) |
| Voice | Read text aloud with browser speech synthesis. | [Voice guide](https://openlib.in/scripts/voice/voice.md) | [voice.min.js](https://openlib.in/scripts/voice/voice.min.js) |

### Views

| View | Purpose | Guide | Bundle |
|---|---|---|---|
| CardView | Render responsive cards using the Elevate theme. | [CardView guide](https://openlib.in/scripts/cardview/cardview.md) | [cardview.min.js](https://openlib.in/scripts/cardview/cardview.min.js) |
| DocsView | Create a navigable documentation panel for HTML and Markdown pages. | [DocsView guide](https://openlib.in/scripts/docsview/docsview.md) | [docsview.min.js](https://openlib.in/scripts/docsview/docsview.min.js) |

### Node.js Modules

| Module | Purpose | Guide | Bundle |
|---|---|---|---|
| Crypto | Encrypt and decrypt values and structured JSON in Node.js. | [Node Crypto guide](https://openlib.in/node/crypto/crypto.md) | [crypto.min.mjs](https://openlib.in/node/crypto/crypto.min.mjs) |

## TypeScript Interfaces

This overview describes catalog entries. Refer to an individual library guide for its API types.

```ts
export interface OpenLibScriptEntry {
  name: string;
  description: string;
  guideUrl: string;
  bundleUrl: string;
  runtime: "browser" | "node";
  category: "library" | "view";
}
```

## Prerequisites / Notes

- Browser bundles are hosted under `/scripts/<library>/<library>.min.js`.
- The Node.js bundle is an ES module hosted under `/node/crypto/crypto.min.mjs`.
- Load the Elevate stylesheet when using CardView or DocsView.
- Individual guides include API-specific prerequisites, errors, and usage details.
