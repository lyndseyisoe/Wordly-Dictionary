const form = document.getElementById("searchForm");
const input = document.getElementById("wordInput");
const result = document.getElementById("result");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const word = input.value.trim();

  if (!word) {
    result.innerHTML = "<p>Please enter a word</p>";
    return;
  }

  result.innerHTML = "<p>Searching...</p>";

  try {
    // fetch word data from API
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
    );

    if (!response.ok) {
      throw new Error("Word not found");
    }

    const data = await response.json();
    displayWord(data[0]);

  } catch (error) {
    result.innerHTML = `<p style="color:red;">${error.message}</p>`;
  }
});

function displayWord(data) {
    const word = data.word;

    const phonetic = data.phonetics?.[0]?.text || "N/A";
    
    const audioObj = data.phonetics?.find(p => p.audio && p.audio !== "");
    const audio = audioObj ? audioObj.audio : null;

    const definitions = data.meanings?.[0]?.definitions || [];

    const definitionsHTML = definitions
        .map(def => `<li>${def.definition}</li>`)
        .join("");

    const example =
        data.meanings?.[0]?.definitions?.[0]?.example || "No example available";

    const partOfSpeech =
        data.meanings?.[0]?.partOfSpeech || "N/A";

  result.innerHTML = `
    <h2>${word}</h2>
    <p><strong>Pronunciation:</strong> ${phonetic}</p>
    <p><strong>Part of Speech:</strong> ${partOfSpeech}</p>

    ${audio ? `<button id="playAudio"> Play Audio</button>` : ""}

    <p><strong>Definitions:</strong></p>
    <ul>${definitionsHTML}</ul>

    <p><strong>Example:</strong> ${example}</p>

    <button id="saveWord"> Save Word</button>
  `;

  if (audio) {
    document.getElementById("playAudio").addEventListener("click", () => {
      new Audio(audio).play();
    });
  }

  document.getElementById("saveWord").addEventListener("click", () => {
    saveWord(word);
  });
}

function saveWord(word) {
  let savedWords = JSON.parse(localStorage.getItem("words")) || [];

  if (!savedWords.includes(word)) {
    savedWords.push(word);
    localStorage.setItem("words", JSON.stringify(savedWords));
    alert("Word saved!");
    displaySavedWords();
  } else {
    alert("Word already saved!");
  }
}

function displaySavedWords() {
  const savedWords = JSON.parse(localStorage.getItem("words")) || [];
  const list = document.getElementById("savedWordsList");

  if (savedWords.length === 0) {
    list.innerHTML = "<p>No saved words yet</p>";
    return;
  }

list.innerHTML = savedWords
  .map(word => `<li class="saved-word" data-word="${word}">${word}</li>`)
  .join("");
}

const toggleBtn = document.getElementById("toggleTheme");

toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
  }

  displaySavedWords(); 
  
});

  document.getElementById("savedWordsList").addEventListener("click", (e) => {
  if (e.target.classList.contains("saved-word")) {
    input.value = e.target.dataset.word;
    form.dispatchEvent(new Event("submit"));
  }
});