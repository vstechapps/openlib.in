(function (global) {
  let recognition = null;

  const SPEECH_EVENT = "SPEECH";
  const EVENT_START = "START";
  const EVENT_INPUT = "INPUT";
  const EVENT_END = "END";
  const EVENT_ERROR = "ERROR";


  function init() {
    const SpeechRecognition = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (typeof SpeechRecognition !== "function") {
      recognition = null;
      console.error("Speech initialization failed: SpeechRecognition API is not available.");
      return false;
    }

    if (recognition) return true;

    try {
      recognition = new SpeechRecognition();
      recognition.onresult = (event) => {
        let text = "";
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          if (result.isFinal && result[0]) {
            text += result[0].transcript;
          }
        }
        text = text.trim();
        if (text) {
          global.postMessage(
            { type: SPEECH_EVENT, timestamp: Date.now(), data: { action: EVENT_INPUT, text } },
            global.location.origin
          );
        }
      };
      recognition.onerror = (event) => {
          global.postMessage(
            { type: SPEECH_EVENT, timestamp: Date.now(), data: { action: EVENT_ERROR, text: event.error } },
            global.location.origin
          );
        console.error("Speech recognition error:", event.error);
      };
      recognition.addEventListener("audiostart", () => {
        console.log("Audio capturing started");
          global.postMessage(
            { type: SPEECH_EVENT, timestamp: Date.now(), data: { action: EVENT_START } },
            global.location.origin
          );
      });
      recognition.addEventListener("audioend", () => {
        console.log("Audio capturing ended");
          global.postMessage(
            { type: SPEECH_EVENT, timestamp: Date.now(), data: { action: EVENT_END } },
            global.location.origin
          );
      });
      return true;
    } catch (error) {
      recognition = null;
      console.error("Speech initialization failed:", error);
      return false;
    }
  }

  function getRecognition() {
    if (!recognition) {
      throw new Error("Speech is not initialized. Call Speech.init() first.");
    }
    return recognition;
  }

  function start() {
    try {
      getRecognition().start();
    } catch (error) {
      console.error("Speech start failed:", error);
      throw error;
    }
  }

  function stop() {
    try {
      getRecognition().stop();
    } catch (error) {
      console.error("Speech stop failed:", error);
      throw error;
    }
  }

  global.Speech = Object.assign(global.Speech || {}, {
    init,
    start,
    stop,
    SPEECH_EVENT,
    EVENT_START,
    EVENT_INPUT,
    EVENT_END,
    EVENT_ERROR,
  });
})(window);