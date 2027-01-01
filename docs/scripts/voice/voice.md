# OpenLib Voice

`voice.js` exposes the browser global `Voice`, a wrapper around the Web Speech API's `SpeechSynthesis` and `SpeechSynthesisUtterance`.

## Load Library

```html
<script src="https://openlib.in/scripts/voice/voice.min.js"></script>
```

## Usage

Initialize the wrapper and synthesize speech from text:

```js
if (!Voice.init()) {
  throw new Error("Speech synthesis is not available in this browser.");
}

Voice.speak("Hello. This text will be spoken aloud.");
```

By default, Voice prefers a female-sounding English voice when the browser provides one. Pass a language prefix as the second argument to select a preferred voice for another language:

```js
Voice.speak("Hola. Este texto se leerá en voz alta.", "es");
```

## Examples

### Speak text from a text field

```html
<input id="voice-text" value="Hello from OpenLib Voice">
<button id="speak" type="button">Speak</button>
<button id="stop" type="button">Stop</button>
```

```js
Voice.init();

document.querySelector("#speak").addEventListener("click", () => {
  Voice.speak(document.querySelector("#voice-text").value);
});

document.querySelector("#stop").addEventListener("click", () => {
  Voice.stop();
});
```

### Listen for synthesis events

`START` and `END` report utterance lifecycle events. `ERROR` includes the browser error code in `data.text`:

```js
window.addEventListener("message", (event) => {
  if (event.data?.type !== Voice.VOICE_EVENT) return;

  if (event.data.data.action === Voice.EVENT_START) {
    console.log("Speech started");
  } else if (event.data.data.action === Voice.EVENT_END) {
    console.log("Speech finished");
  } else if (event.data.data.action === Voice.EVENT_ERROR) {
    console.error("Speech synthesis error:", event.data.data.text);
  }
});
```

## Reference

| Method / Event | Signature / Shape | Use |
|---|---|---|
| `init` | `() => boolean` | Initialize browser speech synthesis. Returns `false` and logs an error if the API is unavailable. |
| `speak` | `(text: string, langPrefix?: string) => void` | Queue text for speech, preferring a voice whose name matches a female-voice hint and requested language (defaults to `"en"`). Falls back to another voice matching the requested language, then another hinted voice, then the first browser voice. If no voices are listed yet, leaves the utterance voice unset so the browser chooses. Sets the utterance language to the requested prefix. Throws for empty or non-string input, or if not initialized. |
| `stop` | `() => void` | Cancel the current utterance and clear queued utterances. |
| `VOICE_EVENT` | `"VOICE"` | Message `type` used for all events emitted by this wrapper. |
| `EVENT_START` | `"START"` | `data.action` when an utterance begins speaking. |
| `EVENT_END` | `"END"` | `data.action` when an utterance finishes speaking. |
| `EVENT_ERROR` | `"ERROR"` | `data.action` when synthesis fails; the browser error code is in `data.text`. |

Messages have this shape: `{ type: Voice.VOICE_EVENT, timestamp, data: { action, text? } }`. The `text` field is present for `ERROR` actions.

## TypeScript Interfaces

```ts
export type VoiceAction = "START" | "END" | "ERROR";

export interface VoiceMessage {
  type: "VOICE";
  timestamp: number;
  data: {
    action: VoiceAction;
    text?: string;
  };
}

export interface VoiceApi {
  readonly VOICE_EVENT: "VOICE";
  readonly EVENT_START: "START";
  readonly EVENT_END: "END";
  readonly EVENT_ERROR: "ERROR";
  init(): boolean;
  speak(text: string, langPrefix?: string): void;
  stop(): void;
}

declare global {
  interface Window {
    Voice: VoiceApi;
  }
}
```

## Prerequisites / Notes

- Speech synthesis is widely available in modern browsers, but the available voices and their behavior depend on the browser and operating system.
- Voice selection uses names reported by the browser; it is a best-effort heuristic because the Web Speech API does not expose a standard voice-gender property. Device voice names can differ across desktop, Android, and iOS.
- The name hints include common iOS voices, but an iOS device may expose different names or no voices initially; in those cases the browser selects its default voice.
- Some browsers populate `getVoices()` asynchronously; if no voice is available yet, the utterance uses the browser default.
- Browsers may require speech playback to be started by a user gesture.
- `stop()` cancels the active utterance and all queued utterances; it does not emit an `END` event for canceled speech.
