const TOTAL_UNITS = 10;
const LESSONS_PER_UNIT = 4;
const QUESTIONS_PER_LESSON = 10;

const vocabulary = [
  { word: "Selam", geez: "ሰላም", meaning: "Hallo" },
  { word: "Kemey", geez: "ከመይ", meaning: "Hoe?" },
  { word: "Ayni", geez: "ኣይኒ", meaning: "Oog" },
  { word: "Bet", geez: "ቤት", meaning: "Huis" },
  { word: "Ab", geez: "ኣብ", meaning: "In / op" },
  { word: "Mesi", geez: "መሲ", meaning: "Voorbeeldwoord" },
  { word: "Adey", geez: "ኣደይ", meaning: "Mijn moeder" },
  { word: "Aboy", geez: "ኣቦይ", meaning: "Mijn vader" },
  { word: "Tsebuk", geez: "ጽቡቕ", meaning: "Goed" },
  { word: "Yekenyeley", geez: "የቐንየለይ", meaning: "Dank je" }
];

// Voorbeeldletters; controleer uitspraak en schrijfwijze met een Tigrinya-spreker.
const alphabet = [
  ["ሀ", "he"], ["ለ", "le"], ["ሐ", "ḥe"],
  ["መ", "me"], ["ረ", "re"], ["ሰ", "se"],
  ["በ", "be"], ["ተ", "te"], ["ነ", "ne"],
  ["ከ", "ke"], ["ወ", "we"], ["የ", "ye"]
];

let player = JSON.parse(localStorage.getItem("zemalingoPlayer") || "null");
let xp = Number(localStorage.getItem("zemalingoXP") || 0);
let completedLessons = JSON.parse(
  localStorage.getItem("zemalingoCompleted") || "[]"
);

let currentLesson = 0;
let questionIndex = 0;
let selectedAnswer = null;
let lessonScore = 0;
let answered = false;

function saveProgress() {
  localStorage.setItem("zemalingoXP", xp);
  localStorage.setItem(
    "zemalingoCompleted",
    JSON.stringify(completedLessons)
  );
  updateStats();
}

function startApp() {
  const name = document.getElementById("usernameInput").value.trim();

  if (!name) {
    alert("Vul eerst een gebruikersnaam in.");
    return;
  }

  player = { name };
  localStorage.setItem("zemalingoPlayer", JSON.stringify(player));
  updateStats();
  showPage("home");
}

function updateStats() {
  const name = player?.name || "leerling";

  document.getElementById("playerName").textContent = name;
  document.getElementById("xp").textContent = xp;
  document.getElementById("completed").textContent =
    completedLessons.length;

  document.getElementById("homeXP").textContent = xp;
  document.getElementById("homeLessons").textContent =
    completedLessons.length;

  document.getElementById("rewardXP").textContent = xp + " XP";
  document.getElementById("rewardLessons").textContent =
    completedLessons.length + " lessen voltooid";
}

function showPage(id) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");

  if (id === "course") renderCourse();
  if (id === "alphabet") renderAlphabet();
  if (id === "rewards") updateStats();
}

function lessonIsUnlocked(number) {
  return number === 0 || completedLessons.includes(number - 1);
}

function renderCourse() {
  const list = document.getElementById("courseList");
  list.innerHTML = "";

  for (let unit = 0; unit < TOTAL_UNITS; unit++) {
    const section = document.createElement("div");
    section.className = "unit";

    const heading = document.createElement("h2");
    heading.textContent = "🌿 Unit " + (unit + 1);
    section.appendChild(heading);

    const buttons = document.createElement("div");
    buttons.className = "lesson-buttons";

    for (let lesson = 0; lesson < LESSONS_PER_UNIT; lesson++) {
      const number = unit * LESSONS_PER_UNIT + lesson;
      const button = document.createElement("button");

      button.textContent = completedLessons.includes(number)
        ? "✓"
        : number + 1;

      if (completedLessons.includes(number)) {
        button.classList.add("done");
      } else if (!lessonIsUnlocked(number)) {
        button.classList.add("locked");
        button.disabled = true;
        button.textContent = "🔒";
      }

      button.onclick = () => beginLesson(number);
      buttons.appendChild(button);
    }

    section.appendChild(buttons);
    list.appendChild(section);
  }
}

function beginLesson(number) {
  if (!lessonIsUnlocked(number)) return;

  currentLesson = number;
  questionIndex = 0;
  lessonScore = 0;
  showPage("lesson");
  renderQuestion();
}

function getQuestion() {
  const item = vocabulary[questionIndex % vocabulary.length];

  return {
    item,
    choices: [
      item.meaning,
      ...vocabulary
        .filter(v => v !== item)
        .slice(0, 3)
        .map(v => v.meaning)
    ].sort(() => Math.random() - 0.5)
  };
}

function speakWord(word) {
  if (!("speechSynthesis" in window)) {
    alert("Voorlezen wordt niet ondersteund op dit apparaat.");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "ti-ER";
  speechSynthesis.speak(utterance);
}

function renderQuestion() {
  answered = false;
  selectedAnswer = null;

  const question = getQuestion();
  const item = question.item;

  document.getElementById("lessonProgress").textContent =
    "Oefening " + (questionIndex + 1) + "/10";

  document.getElementById("progressBar").style.width =
    ((questionIndex + 1) / QUESTIONS_PER_LESSON * 100) + "%";

  document.getElementById("feedback").textContent = "";
  document.getElementById("checkButton").hidden = false;
  document.getElementById("nextButton").hidden = true;

  const exercise = document.getElementById("exercise");
  exercise.innerHTML = "";

  const heading = document.createElement("h2");
  heading.textContent = "Wat betekent dit woord?";
  exercise.appendChild(heading);

  const word = document.createElement("h1");
  word.textContent = item.word + " (" + item.geez + ")";
  exercise.appendChild(word);

  const audio = document.createElement("button");
  audio.textContent = "🔊 Luister";
  audio.onclick = () => speakWord(item.word);
  exercise.appendChild(audio);

  question.choices.forEach(choice => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.textContent = choice;

    button.onclick = () => {
      if (answered) return;

      selectedAnswer = choice;
      document.querySelectorAll(".answer-option").forEach(b => {
        b.classList.remove("selected");
      });
      button.classList.add("selected");
    };

    exercise.appendChild(button);
  });
}

function checkAnswer() {
  if (answered) return;

  if (!selectedAnswer) {
    document.getElementById("feedback").textContent =
      "Kies eerst een antwoord.";
    return;
  }

  answered = true;

  const correct = vocabulary[questionIndex % vocabulary.length].meaning;

  if (selectedAnswer === correct) {
    lessonScore++;
    xp += 10;
    document.getElementById("feedback").textContent =
      "Goed gedaan! +10 XP 🌟";
  } else {
    document.getElementById("feedback").textContent =
      "Het juiste antwoord is: " + correct;
  }

  saveProgress();
  document.getElementById("checkButton").hidden = true;
  document.getElementById("nextButton").hidden = false;
}

function nextQuestion() {
  questionIndex++;

  if (questionIndex >= QUESTIONS_PER_LESSON) {
    finishLesson();
  } else {
    renderQuestion();
  }
}

function finishLesson() {
  if (!completedLessons.includes(currentLesson)) {
    completedLessons.push(currentLesson);
  }

  saveProgress();

  document.getElementById("exercise").innerHTML =
    "<h2>🎉 Les voltooid!</h2>" +
    "<p>Je had " + lessonScore + " van de 10 goed.</p>";

  document.getElementById("feedback").textContent =
    "Je hebt " + lessonScore * 10 + " XP verdiend in deze les.";

  document.getElementById("checkButton").hidden = true;
  document.getElementById("nextButton").hidden = false;
  document.getElementById("nextButton").textContent = "Terug naar leerpad";
  document.getElementById("nextButton").onclick = () => {
    document.getElementById("nextButton").textContent = "Verder";
    document.getElementById("nextButton").onclick = nextQuestion;
    showPage("course");
  };
}

function renderAlphabet() {
  const grid = document.getElementById("alphabetGrid");
  grid.innerHTML = "";

  alphabet.forEach(([letter, sound]) => {
    const card = document.createElement("div");
    card.className = "letter-card";
    card.innerHTML = letter + "<small>" + sound + "</small>";
    grid.appendChild(card);
  });
}

function initializeApp() {
  if (player) {
    showPage("home");
  } else {
    showPage("welcome");
  }

  updateStats();
  renderAlphabet();
}

initializeApp();
