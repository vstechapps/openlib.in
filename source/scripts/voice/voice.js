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

  function getFemaleVoice(langPrefix = "en") {
    const voices = getSynthesis().getVoices();
    const hints = [
      "female", "woman", "zira", "samantha", "victoria", "aria", "ava",
      "allison", "zoe", "nicky", "siri", "google uk english female",
      "veena", "priya", "karen", "moira", "tessa", "amelie", "anna",
      "helena", "lucia", "maria", "sara", "satu", "yuna", "kyoko",
      "lekha", "heera", "susan", "hazel",
    ];
    const languagePrefix = typeof langPrefix === "string"
      ? langPrefix.trim().toLowerCase()
      : "";
    const availableVoices = voices.filter(
      (voice) => voice && typeof voice.name === "string" && typeof voice.lang === "string"
    );
    const matchesHint = (voice) => {
      const name = voice.name.toLowerCase();
      return hints.some((hint) => name.includes(hint));
    };
    const matchesLanguage = (voice) =>
      !languagePrefix || voice.lang.toLowerCase().startsWith(languagePrefix);

    return availableVoices.find(
      (voice) => matchesLanguage(voice) && matchesHint(voice)
    ) ||
      availableVoices.find(matchesHint) ||
      availableVoices.find(matchesLanguage) ||
      availableVoices[0] ||
      null;
  }

  function speak(text, langPrefix = "en") {
    if (typeof text !== "string" || !text.trim()) {
      throw new TypeError("Voice.speak expects non-empty text.");
    }

    try {
      const currentSynthesis = getSynthesis();
      const utterance = new Utterance(text);
      const voice = getFemaleVoice(langPrefix);
      if (voice) utterance.voice = voice;
      if (typeof langPrefix === "string" && langPrefix.trim()) {
        utterance.lang = langPrefix.trim();
      }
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
