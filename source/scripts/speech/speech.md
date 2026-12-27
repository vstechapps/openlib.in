# OpenLib Speech

`speech.js` exposes the browser global `Speech`, a small wrapper around the Web Speech API's `SpeechRecognition`.

## Load Library

```html
<script src="https://openlib.in/scripts/speech/speech.min.js"></script>
```

## Usage

Initialize the wrapper, start recognition from a user action, and stop it when finished:

```js
if (!Speech.init()) {
  throw new Error("Speech recognition is not available in this browser.");
}

document.querySelector("#start-speech").addEventListener("click", () => {
  Speech.start();
});

document.querySelector("#stop-speech").addEventListener("click", () => {
  Speech.stop();
});
```

## Examples

### Listen for recognized speech

`SpeechEnd` is posted when audio capture ends. `SpeechInput` is posted when a final transcript is received; recognition may deliver it after `SpeechEnd`:

```js
window.addEventListener("message", (event) => {
  if (event.data?.type === "SpeechEnd") {
    console.log("Audio capture ended");
  } else if (event.data?.type === "SpeechInput") {
    const text = event.data.data.text;
    console.log("Recognized speech:", text);
  }
});
```

### Start and stop with buttons

```html
<button id="start-speech" type="button">Start listening</button>
<button id="stop-speech" type="button">Stop listening</button>
```

```js
Speech.init();
document.querySelector("#start-speech").addEventListener("click", Speech.start);
document.querySelector("#stop-speech").addEventListener("click", Speech.stop);
```

## Reference

| Method / Event | Signature / Shape | Use |
|---|---|---|
| `init` | `() => boolean` | Initialize native speech recognition. Returns `false` and logs an error if the API is unavailable or initialization fails. |
| `start` | `() => void` | Start listening. Call from a user action where browser permission policies require it. Throws if not initialized or the native API rejects the operation. |
| `stop` | `() => void` | Stop listening and allow the browser to return captured speech. Throws if not initialized or the native API rejects the operation. |
| `SpeechEnd` | `{ type: "SpeechEnd", timestamp: number }` | `window` message posted when the native `audioend` event fires and audio capture ends. |
| `SpeechInput` | `{ type: "SpeechInput", timestamp: number, data: { text: string } }` | `window` message posted when a non-empty final transcript is recognized. |

## TypeScript Interfaces

```ts
export interface SpeechEndMessage {
  type: "SpeechEnd";
  timestamp: number;
}

export interface SpeechInputMessage {
  type: "SpeechInput";
  timestamp: number;
  data: {
    text: string;
  };
}

export interface SpeechApi {
  init(): boolean;
  start(): void;
  stop(): void;
}

declare global {
  interface Window {
    Speech: SpeechApi;
  }
}
```

## Prerequisites / Notes

- `SpeechRecognition` has limited browser availability. The wrapper also checks the commonly used `webkitSpeechRecognition` constructor.
- The browser asks for microphone permission; start recognition from a user gesture when required.
- Depending on the browser, speech may be sent to a remote recognition service and may not work offline. Review the browser's privacy behavior before use.
