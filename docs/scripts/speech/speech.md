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

Use the exported constants to match speech events and actions. `START` is posted after recognition starts successfully. `END` is posted when audio capture ends; a final `INPUT` transcript may arrive afterward:

```js
window.addEventListener("message", (event) => {
  if (event.data?.type !== Speech.SPEECH_EVENT) return;

  if (event.data.data.action === Speech.EVENT_START) {
    console.log("Speech recognition started");
  } else if (event.data.data.action === Speech.EVENT_END) {
    console.log("Audio capture ended");
  } else if (event.data.data.action === Speech.EVENT_INPUT) {
    const text = event.data.data.text;
    console.log("Recognized speech:", text);
  } else if (event.data.data.action === Speech.EVENT_ERROR) {
    console.error("Speech recognition error:", event.data.data.text);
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
| `SPEECH_EVENT` | `"SPEECH"` | Message `type` used for all events emitted by this wrapper. |
| `EVENT_START` | `"START"` | `data.action` posted after the native `start()` call succeeds. |
| `EVENT_INPUT` | `"INPUT"` | `data.action` for a non-empty final transcript; the text is in `data.text`. |
| `EVENT_END` | `"END"` | `data.action` when the native `audioend` event fires. |
| `EVENT_ERROR` | `"ERROR"` | `data.action` when the native recognition API reports an error; the error code is in `data.text`. |

Messages have this shape: `{ type: Speech.SPEECH_EVENT, timestamp, data: { action, text? } }`. The `text` field is present for `INPUT` and `ERROR` actions.

## TypeScript Interfaces

```ts
export type SpeechAction =
  | "START"
  | "INPUT"
  | "END"
  | "ERROR";

export interface SpeechMessage {
  type: "SPEECH";
  timestamp: number;
  data: {
    action: SpeechAction;
    text?: string;
  };
}

export interface SpeechApi {
  readonly SPEECH_EVENT: "SPEECH";
  readonly EVENT_START: "START";
  readonly EVENT_INPUT: "INPUT";
  readonly EVENT_END: "END";
  readonly EVENT_ERROR: "ERROR";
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
