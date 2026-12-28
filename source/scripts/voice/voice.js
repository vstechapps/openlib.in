(function (global) {
  let synthesis = null;
  let Utterance = null;

  const VOICE_EVENT = "VOICE";
  const EVENT_START = "START";
  const EVENT_END = "END";
  const EVENT_ERROR = "ERROR";

  function postEvent(action, text) {
    const data = { action };
    if (text !== undefined) data.text = text;
    global.postMessage(
      { type: VOICE_EVENT, timestamp: Date.now(), data },
      global.location.origin
    );
  }

  function init() {
    if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== "function") {
      synthesis = null;
      Utterance = null;
      console.error("Voice initialization failed: SpeechSynthesis API is not available.");
      return false;
    }

    synthesis = global.speechSynthesis;
    Utterance = global.SpeechSynthesisUtterance;
    return true;
  }

  function getSynthesis() {
    if (!synthesis || !Utterance) {
      throw new Error("Voice is not initialized. Call Voice.init() first.");
    }
    return synthesis;
  }

  function speak(text) {
    if (typeof text !== "string" || !text.trim()) {
      throw new TypeError("Voice.speak expects non-empty text.");
    }

    try {
      const currentSynthesis = getSynthesis();
      const utterance = new Utterance(text);
      utterance.onstart = () => postEvent(EVENT_START);
      utterance.onend = () => postEvent(EVENT_END);
      utterance.onerror = (event) => {
        postEvent(EVENT_ERROR, event.error);
        console.error("Speech synthesis error:", event.error);
      };
      currentSynthesis.speak(utterance);
    } catch (error) {
      console.error("Voice speak failed:", error);
      throw error;
    }
  }

  function stop() {
    try {
      getSynthesis().cancel();
    } catch (error) {
      console.error("Voice stop failed:", error);
      throw error;
    }
  }

  global.Voice = Object.assign(global.Voice || {}, {
    init,
    speak,
    stop,
    VOICE_EVENT,
    EVENT_START,
    EVENT_END,
    EVENT_ERROR,
  });
})(window);
