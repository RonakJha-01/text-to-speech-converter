// converter.js (diagnostic + robust voices handling)
let speech = new SpeechSynthesisUtterance();
let voices = [];
const selectVoice = document.querySelector("select");
const btn = document.querySelector("button");
const textarea = document.querySelector("textarea");

function populateVoices() {
  voices = window.speechSynthesis.getVoices() || [];
  console.log("populateVoices, count =", voices.length);
  selectVoice.innerHTML = "";
  voices.forEach((voice, i) => {
    selectVoice.options[i] = new Option(voice.name + (voice.lang ? ` (${voice.lang})` : ""), i);
  });
  if (voices.length) {
    // choose a default
    speech.voice = voices[0];
    selectVoice.value = 0;
  }
}

populateVoices();
window.speechSynthesis.onvoiceschanged = () => {
  console.log("onvoiceschanged fired");
  populateVoices();
};

selectVoice.addEventListener("change", () => {
  const idx = +selectVoice.value;
  if (voices[idx]) speech.voice = voices[idx];
});

// helper to set button html
function setBtn(label, iconPath = null) {
  if (iconPath) {
    btn.innerHTML = `<img src="${iconPath}" alt="${label}" style="width:16px; margin-right:8px; vertical-align:middle;"> ${label}`;
  } else {
    btn.textContent = label;
  }
}

setBtn("Listen", "play.png");

speech.onend = () => {
  console.log("speech ended");
  setBtn("Listen", "restart.png");
};
speech.onerror = (e) => {
  console.error("speech error", e);
  setBtn("Listen", "restart.png");
};

// If voices are empty, try populating on first user gesture (some browsers need this)
document.addEventListener("click", function firstUserGesture() {
  if (!voices.length) {
    console.log("first user click - repopulating voices");
    populateVoices();
  }
  document.removeEventListener("click", firstUserGesture);
});

btn.addEventListener("click", () => {
  const text = textarea.value.trim();
  console.log("button clicked, text length:", text.length);
  // If no text and nothing speaking
  if (!text && !window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    alert("Please type something to speak.");
    return;
  }

  // resume if paused
  if (window.speechSynthesis.paused) {
    console.log("resuming speech");
    window.speechSynthesis.resume();
    setBtn("Pause", "pause.png");
    return;
  }

  // pause if currently speaking
  if (window.speechSynthesis.speaking) {
    console.log("pausing speech");
    window.speechSynthesis.pause();
    setBtn("Resume", "play.png");
    return;
  }

  // not speaking -> start
  // ensure we have voices; if not, attempt to repopulate and continue
  if (!voices.length) {
    console.warn("No voices available yet. Trying to populate and will attempt to speak.");
    populateVoices();
  }
  speech.text = text;
  console.log("speaking with voice:", speech.voice && speech.voice.name);
  window.speechSynthesis.speak(speech);
  setBtn("Pause", "pause.png");
});
