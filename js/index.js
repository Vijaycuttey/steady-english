const memoryStorage = {};
function safeGetItem(k) { try { return window.localStorage.getItem(k); } catch (e) { return memoryStorage[k] || null; } }
function safeSetItem(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { memoryStorage[k] = v; } }
function safeRemoveItem(k) { try { window.localStorage.removeItem(k); } catch (e) { delete memoryStorage[k]; } }
function escapeHtml(str) { return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

function initTheme() { applyTheme(safeGetItem("steady_theme") || "light"); }
function toggleTheme() {
  const nextTheme = (document.documentElement.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark";
  safeSetItem("steady_theme", nextTheme);
  applyTheme(nextTheme);
}
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (document.body) document.body.classList.toggle("dark-theme", theme === "dark");
  const label = theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
  const navBtn = document.getElementById("themeToggleBtn");
  const authBtn = document.getElementById("authThemeBtn");
  if (navBtn) navBtn.textContent = label;
  if (authBtn) authBtn.textContent = label;
}

let motiveTimer = null;
const motivationalQuotes = [
  "Consistency beats talent! Every single word you practice builds real confidence.",
  "அருமை! (Awesome!) You're building strong English fluency one step at a time.",
  "Keep this momentum going! Just a few more tasks to hit your daily fluency goal.",
  "Great learners don't stop at one word—try speaking or taking the quiz next!",
  "Your future self will thank you for the English practice you are doing right now."
];
function launchConfetti() {
  const container = document.getElementById("confettiContainer");
  if (!container) return;
  const colors = ["#facc15", "#4f46e5", "#10b981", "#ec4899", "#06b6d4", "#f97316"];
  for (let i = 0; i < 36; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = (Math.random() * 0.35) + "s";
    container.appendChild(piece);
    setTimeout(() => piece.remove(), 2800);
  }
}
function celebrateTask(title, points, badgeKey = null, customMotive = null) {
  stats.xp += points;
  stats.dailyTasks = (stats.dailyTasks || 0) + 1;
  if (badgeKey && !stats.badges.includes(badgeKey)) stats.badges.push(badgeKey);
  updateDashboard();
  launchConfetti();
  const toast = document.getElementById("motivationToast");
  const icons = ["🏆", "🔥", "🚀", "🌟", "🎉"];
  document.getElementById("motiveIcon").textContent = icons[Math.floor(Math.random() * icons.length)];
  document.getElementById("motiveTitle").textContent = `${title} (+${points} XP)`;
  document.getElementById("motiveMessage").textContent = customMotive || motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
  const remaining = Math.max(0, 5 - stats.dailyTasks);
  document.getElementById("motiveNextGoal").textContent = remaining > 0
    ? `🎯 Stay & complete ${remaining} more task${remaining > 1 ? "s" : ""} to hit your 5/5 Daily Goal!`
    : `👑 Daily Goal Smashed (${stats.dailyTasks} tasks done)! Keep climbing to the next Rank!`;
  toast.style.display = "flex";
  clearTimeout(motiveTimer);
  motiveTimer = setTimeout(() => { toast.style.display = "none"; }, 5200);
}

let authMode = "login";
let currentUser = null;
function switchAuthMode(mode) {
  authMode = mode;
  document.getElementById("tabLogin").classList.toggle("active", mode === "login");
  document.getElementById("tabSignup").classList.toggle("active", mode === "signup");
  document.getElementById("nameFieldGroup").style.display = mode === "signup" ? "block" : "none";
  document.getElementById("authSubmitBtn").textContent = mode === "signup" ? "Create My Personal Account →" : "Sign In to My Workspace →";
  document.getElementById("authError").textContent = "";
}
function getAllUsers() { try { return JSON.parse(safeGetItem("steady_users_db") || "{}"); } catch (e) { return {}; } }
function saveAllUsers(usersObj) { safeSetItem("steady_users_db", JSON.stringify(usersObj)); }
function handleEmailAuth() {
  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  const nameInput = document.getElementById("authName").value.trim();
  const errorBox = document.getElementById("authError");
  if (!email || !email.includes("@")) { errorBox.textContent = "Please enter a valid Email ID."; return; }
  if (!password || password.length < 4) { errorBox.textContent = "Please enter a password (at least 4 characters)."; return; }
  const users = getAllUsers();
  if (authMode === "signup") {
    if (users[email]) { errorBox.textContent = "This email is already registered. Switch to Sign In."; return; }
    users[email] = { name: nameInput || email.split("@")[0], email, password, provider: "email" };
    saveAllUsers(users);
    loginSuccess(users[email]);
  } else {
    if (!users[email]) {
      users[email] = { name: email.split("@")[0], email, password, provider: "email" };
      saveAllUsers(users);
      loginSuccess(users[email]);
      return;
    }
    if (users[email].password && users[email].password !== password) { errorBox.textContent = "Incorrect password. Please try again."; return; }
    loginSuccess(users[email]);
  }
}
function quickGoogleLogin() {
  const email = (document.getElementById("quickGoogleEmail")?.value || document.getElementById("authEmail")?.value || "").trim().toLowerCase();
  const errorBox = document.getElementById("authError");
  if (!email || !email.includes("@")) { errorBox.textContent = "Please enter your Gmail address first."; return; }
  const users = getAllUsers();
  const userObj = users[email] || { name: email.split("@")[0].replace(/[._]/g, " "), email, provider: "google" };
  users[email] = userObj;
  saveAllUsers(users);
  loginSuccess(userObj);
}
function loginSuccess(userObj) {
  currentUser = userObj;
  safeSetItem("steady_active_user", JSON.stringify(userObj));
  document.getElementById("authScreen").style.display = "none";
  document.getElementById("mainApp").style.display = "block";
  const formattedName = userObj.name.charAt(0).toUpperCase() + userObj.name.slice(1);
  document.getElementById("userDisplayName").textContent = formattedName;
  document.getElementById("userDisplayEmail").textContent = userObj.email;
  document.getElementById("heroFirstName").textContent = formattedName.split(" ")[0];
  document.getElementById("userAvatar").textContent = formattedName.charAt(0).toUpperCase();
  document.getElementById("nbOwnerEmail").textContent = userObj.email;
  loadUserStats();
  renderWordOfTheDay();
  renderNotebook();
  populateVoices();
}
function logoutUser() {
  stopAllSpeech();
  currentUser = null;
  safeRemoveItem("steady_active_user");
  document.getElementById("mainApp").style.display = "none";
  document.getElementById("authScreen").style.display = "flex";
}
function getUserStorageKey() { return currentUser ? `steady_data_${currentUser.email}` : "steady_data_guest"; }
let stats = { learned: 0, quizzes: 0, correct: 0, totalQuestions: 0, xp: 0, dailyTasks: 0, streak: 1, badges: [], notebook: [] };
function loadUserStats() {
  const saved = safeGetItem(getUserStorageKey());
  const today = new Date();
  const todayStr = today.toDateString();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  stats = saved ? JSON.parse(saved) : { learned: 0, quizzes: 0, correct: 0, totalQuestions: 0, xp: 0, dailyTasks: 0, streak: 1, lastDate: todayStr, badges: [], notebook: [] };
  if (!stats.streak) stats.streak = 1;
  if (stats.lastDate !== todayStr) {
    stats.streak = stats.lastDate === yesterdayStr ? stats.streak + 1 : 1;
    stats.dailyTasks = 0;
    stats.lastDate = todayStr;
  }
  if (!stats.notebook) stats.notebook = [];
  if (!stats.badges) stats.badges = [];
  updateDashboard();
}
function saveUserStats() { safeSetItem(getUserStorageKey(), JSON.stringify(stats)); }
function getRankInfo(xp) {
  if (xp < 100) return { title: "🌱 Beginner", next: 100, base: 0 };
  if (xp < 250) return { title: "🚀 Explorer", next: 250, base: 100 };
  if (xp < 500) return { title: "🔥 Communicator", next: 500, base: 250 };
  return { title: "👑 Master", next: 1000, base: 500 };
}
function updateDashboard() {
  document.getElementById("wordsLearned").textContent = stats.learned;
  document.getElementById("notebookCount").textContent = stats.notebook.length;
  document.getElementById("nbTabBadge").textContent = stats.notebook.length;
  document.getElementById("quizzesFinished").textContent = stats.quizzes;
  const streakEl = document.getElementById("streakPill");
  if (streakEl) streakEl.textContent = `🔥 ${stats.streak || 1} Day Streak`;
  let accuracy = stats.totalQuestions > 0 ? Math.round((stats.correct / stats.totalQuestions) * 100) : 0;
  document.getElementById("accuracyStat").textContent = accuracy + "%";
  let rank = getRankInfo(stats.xp);
  document.getElementById("rankBadge").textContent = rank.title;
  document.getElementById("xpText").textContent = `${stats.xp} / ${rank.next} XP`;
  let pct = Math.min(100, Math.round(((stats.xp - rank.base) / (rank.next - rank.base)) * 100));
  document.getElementById("xpBarFill").style.width = pct + "%";
  const dailyDone = stats.dailyTasks || 0;
  const missionPct = Math.min(100, Math.round((dailyDone / 5) * 100));
  document.getElementById("dailyGoalText").textContent = `${dailyDone} / 5 Tasks Completed`;
  document.getElementById("dailyGoalPercent").textContent = `${missionPct}%`;
  document.getElementById("dailyGoalFill").style.width = `${missionPct}%`;
  ["listener", "speaker", "writer", "quiz", "roleplay"].forEach(bKey => {
    const el = document.getElementById(`badge-${bKey}`);
    if (el) el.classList.toggle("unlocked", stats.badges.includes(bKey));
  });
  saveUserStats();
}

let currentWotdItem = null;
function renderWordOfTheDay() {
  const banner = document.getElementById("wotdBanner");
  if (!banner) return;
  const allPool = [];
  Object.keys(vocabulary).forEach(cat => {
    ["Beginner", "Intermediate", "Advanced"].forEach(lvl => {
      vocabulary[cat][lvl].forEach(w => {
        allPool.push({ ...w, meaning: `Key ${lvl.toLowerCase()} vocabulary in ${cat}.` });
      });
    });
  });
  const daySeed = Math.floor(Date.now() / 86400000);
  currentWotdItem = allPool[daySeed % allPool.length];
  const isSaved = stats.notebook.some(n => n.word.toLowerCase() === currentWotdItem.word.toLowerCase());
  banner.innerHTML = `
    <div>
      <div class="wotd-tag">✨ Word of the Day</div>
      <div><span class="wotd-word">${escapeHtml(currentWotdItem.word)}</span><span class="wotd-tamil">(${escapeHtml(currentWotdItem.tamil)} • ${escapeHtml(currentWotdItem.phonetic)})</span></div>
      <p class="wotd-ex">"${escapeHtml(currentWotdItem.example)}"</p>
    </div>
    <div class="btn-row" style="margin-top:0;">
      <button type="button" class="btn-soft" onclick="playNativeTamilAudio(currentWotdItem.tamil, currentWotdItem.phonetic)">🔊 Tamil</button>
      <button type="button" class="btn-soft" onclick="speakCoachReply(currentWotdItem.word + '. ' + currentWotdItem.example)">🔊 English</button>
      <button type="button" id="wotdSaveBtn" class="btn-soft btn-nb-save ${isSaved ? "saved" : ""}" onclick="saveItemToNotebook(currentWotdItem, 'wotdSaveBtn')">${isSaved ? "✅ Saved" : "📓 Save"}</button>
    </div>`;
}

let selectedGender = "female";
let allVoices = [];
const femaleKeywords = ["female", "zira", "aria", "jenny", "samantha", "victoria", "hazel", "susan", "heera", "pallavi", "neerja", "natasha", "sonia", "libby", "clara", "moira", "tessa", "veena", "lekha", "google us english"];
const maleKeywords = ["male", "david", "guy", "mark", "daniel", "george", "ravi", "prabhat", "ryan", "christopher", "eric", "steffan", "alex", "fred", "james", "richard", "oliver", "arthur", "rishi"];
function classifyVoiceGender(voice) {
  const name = voice.name.toLowerCase();
  if (femaleKeywords.some(k => name.includes(k))) return "female";
  if (maleKeywords.some(k => name.includes(k))) return "male";
  return "neutral";
}
function selectVoiceGender(gender) {
  selectedGender = gender;
  document.getElementById("genderFemaleBtn")?.classList.toggle("active", gender === "female");
  document.getElementById("genderMaleBtn")?.classList.toggle("active", gender === "male");
  populateVoices();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const sample = new SpeechSynthesisUtterance(gender === "female" ? "Female voice is now active." : "Male voice is now active.");
    const chosenVoice = getSelectedEnglishVoice();
    if (chosenVoice) sample.voice = chosenVoice;
    sample.lang = chosenVoice?.lang || "en-US";
    sample.pitch = getSelectedPitch();
    sample.rate = getSelectedRate();
    window.speechSynthesis.speak(sample);
  }
}
function populateVoices() {
  if (!("speechSynthesis" in window)) return;
  allVoices = window.speechSynthesis.getVoices();
  const select = document.getElementById("voiceSelect");
  if (!select) return;
  if (!allVoices.length) {
    select.innerHTML = `<option value="">Default ${selectedGender === "female" ? "Female" : "Male"} Voice</option>`;
    return;
  }
  const englishVoices = allVoices.filter(v => v.lang && v.lang.toLowerCase().startsWith("en"));
  const matchingGender = englishVoices.filter(v => classifyVoiceGender(v) === selectedGender);
  const neutralVoices = englishVoices.filter(v => classifyVoiceGender(v) === "neutral");
  const orderedList = matchingGender.length > 0 ? [...matchingGender, ...neutralVoices] : englishVoices;
  orderedList.sort((a, b) => ((b.name.includes("Natural") || b.name.includes("Google") ? 10 : 0) - (a.name.includes("Natural") || a.name.includes("Google") ? 10 : 0)));
  select.innerHTML = "";
  orderedList.forEach(voice => {
    const opt = document.createElement("option");
    opt.value = voice.name;
    const tag = classifyVoiceGender(voice) === "female" ? "👩" : classifyVoiceGender(voice) === "male" ? "👨" : "🔊";
    opt.textContent = `${tag} ${voice.name} (${voice.lang})`;
    select.appendChild(opt);
  });
  if (orderedList.length > 0) select.value = orderedList[0].name;
}
if ("speechSynthesis" in window) {
  populateVoices();
  window.speechSynthesis.onvoiceschanged = populateVoices;
  setTimeout(populateVoices, 400);
}
function getSelectedEnglishVoice() {
  if (!allVoices.length && "speechSynthesis" in window) allVoices = window.speechSynthesis.getVoices();
  const selectedName = document.getElementById("voiceSelect")?.value;
  return allVoices.find(v => v.name === selectedName) || allVoices.find(v => v.lang.startsWith("en") && classifyVoiceGender(v) === selectedGender) || allVoices.find(v => v.lang.startsWith("en")) || null;
}
function getSelectedPitch() {
  const voice = getSelectedEnglishVoice();
  const detected = voice ? classifyVoiceGender(voice) : "neutral";
  return selectedGender === "female" ? (detected === "female" ? 1.05 : 1.22) : (detected === "male" ? 0.92 : 0.72);
}
function getSelectedRate() { return selectedGender === "female" ? 0.95 : 0.89; }

let searchedWordItem = null;
async function fetchTamilTranslation(englishWord) {
  try {
    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ta&dt=t&q=${encodeURIComponent(englishWord)}`);
    const data = await res.json();
    if (data && data[0] && data[0][0] && data[0][0][0]) return data[0][0][0];
  } catch (e) {}
  return englishWord;
}
async function searchUnknownWord() {
  const input = document.getElementById("wordSearchInput");
  const resultBox = document.getElementById("searchResultBox");
  const btn = document.getElementById("searchWordBtn");
  const rawWord = input.value.trim();
  if (!rawWord) return;
  const formattedWord = rawWord.charAt(0).toUpperCase() + rawWord.slice(1).toLowerCase();
  btn.disabled = true;
  resultBox.innerHTML = `<div class="status-toast" style="margin-top:12px;">🔍 Searching Tamil meaning & examples for "<strong>${escapeHtml(formattedWord)}</strong>"...</div>`;
  try {
    const [dictRes, tamilText] = await Promise.all([
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(formattedWord)}`),
      fetchTamilTranslation(formattedWord)
    ]);
    let meaningText = `Used to describe or express "${formattedWord.toLowerCase()}" in English.`;
    let exampleText = `I learned how to use the word "${formattedWord.toLowerCase()}" in a sentence today.`;
    let synonymsList = ["related term", "similar expression"];
    if (dictRes.ok) {
      const data = await dictRes.json();
      const entry = data[0];
      const meanings = entry.meanings || [];
      const definitions = meanings.flatMap(m => m.definitions || []);
      const firstDef = definitions[0] || {};
      const foundEx = definitions.find(d => d.example)?.example;
      const apiSyns = [...new Set([...meanings.flatMap(m => m.synonyms || []), ...definitions.flatMap(d => d.synonyms || [])])];
      if (firstDef.definition) meaningText = firstDef.definition;
      if (foundEx) exampleText = foundEx;
      if (apiSyns.length > 0) synonymsList = apiSyns.slice(0, 5);
    }
    searchedWordItem = { word: formattedWord, tamil: tamilText, phonetic: formattedWord, meaning: meaningText, example: exampleText, synonyms: synonymsList };
    const isSaved = stats.notebook.some(n => n.word.toLowerCase() === formattedWord.toLowerCase());
    resultBox.innerHTML = `
      <div class="word-card search-highlight-card">
        <div class="card-top">
          <h2>🔍 ${escapeHtml(searchedWordItem.word)}</h2>
          <button type="button" id="saveSearchWordBtn" class="btn-soft btn-nb-save ${isSaved ? "saved" : ""}" onclick="saveItemToNotebook(searchedWordItem, 'saveSearchWordBtn')">${isSaved ? "✅ Saved in Notebook" : "📓 Save to My Notebook"}</button>
        </div>
        <div class="tamil-pill">
          <span>தமிழ் பொருள்: ${escapeHtml(searchedWordItem.tamil)}</span>
          <button type="button" class="tamil-play-mini" onclick="playNativeTamilAudio(searchedWordItem.tamil, searchedWordItem.word)">🔊 Tamil Audio</button>
        </div>
        <p class="detail-row"><strong>Meaning:</strong> ${escapeHtml(searchedWordItem.meaning)}</p>
        <p class="detail-row"><strong>Example:</strong> ${escapeHtml(searchedWordItem.example)}</p>
        <p class="detail-row"><strong>Similar words:</strong> ${escapeHtml(searchedWordItem.synonyms.join(", "))}</p>
        <div class="btn-row">
          <button type="button" class="btn-soft" onclick="speakCustomObject(searchedWordItem)">🔊 Listen Full Card</button>
          <button type="button" id="searchStopBtn" class="btn-soft toggle-speech-btn" style="display:none;" onclick="toggleCustomStopResume()">⏹ Stop</button>
          <button type="button" class="btn-speak-partner" onclick="startInteractiveSpeakingPartner(searchedWordItem, 'search-speak-fb')">🎙️ Practice Speaking</button>
        </div>
        <div id="search-speak-fb" class="feedback-box"></div>
      </div>`;
    celebrateTask(`Looked Up "${formattedWord}"`, 10, null, "Curiosity is a superpower! Listen to the Tamil & English audio or save this word to your notebook.");
  } catch (err) {
    resultBox.innerHTML = `<div class="auth-error" style="margin-top:10px;">Could not fetch word details. Please check your internet connection.</div>`;
  } finally { btn.disabled = false; }
}

let nbFlashcardMode = false;
let nbFlashIndex = 0;
let nbFlashFlipped = false;
function saveItemToNotebook(item, btnId) {
  const exists = stats.notebook.some(n => n.word.toLowerCase() === item.word.toLowerCase());
  const btn = document.getElementById(btnId);
  if (!exists) {
    stats.notebook.unshift({ ...item });
    if (btn) { btn.classList.add("saved"); btn.textContent = "✅ Saved in Notebook"; }
    celebrateTask(`Saved "${item.word}" to Notebook`, 10, null, "Building your own personal dictionary! Review your saved words anytime in My Custom Notebook.");
    renderNotebook();
  }
}
async function addCustomWordToNotebook() {
  const wordIn = document.getElementById("nbCustomWord");
  const tamilIn = document.getElementById("nbCustomTamil");
  const exIn = document.getElementById("nbCustomExample");
  const word = wordIn.value.trim();
  if (!word) return;
  const formattedWord = word.charAt(0).toUpperCase() + word.slice(1);
  const tamilMeaning = tamilIn.value.trim() || await fetchTamilTranslation(formattedWord);
  const exampleText = exIn.value.trim() || `I am practicing the word "${formattedWord}" in my notebook.`;
  stats.notebook.unshift({ word: formattedWord, tamil: tamilMeaning, phonetic: formattedWord, meaning: "Personal notebook vocabulary entry.", example: exampleText, synonyms: ["custom note"] });
  wordIn.value = ""; tamilIn.value = ""; exIn.value = "";
  celebrateTask(`Added "${formattedWord}" to Notebook`, 15, null, "Awesome! Your personal vocabulary collection is growing stronger every day.");
  renderNotebook();
}
function removeFromNotebook(index) {
  stats.notebook.splice(index, 1);
  if (nbFlashIndex >= stats.notebook.length) nbFlashIndex = 0;
  updateDashboard();
  renderNotebook();
  if (nbFlashcardMode) renderNotebookFlashcard();
}
function toggleNotebookFlashcards() {
  const area = document.getElementById("notebookFlashcardArea");
  const btn = document.getElementById("nbPracticeBtn");
  if (!stats.notebook.length) { alert("Add or save at least 1 word to your notebook first!"); return; }
  nbFlashcardMode = !nbFlashcardMode;
  nbFlashIndex = 0; nbFlashFlipped = false;
  area.style.display = nbFlashcardMode ? "block" : "none";
  btn.textContent = nbFlashcardMode ? "✖ Close Flashcards" : "🃏 Flashcard Practice";
  if (nbFlashcardMode) renderNotebookFlashcard();
}
function renderNotebookFlashcard() {
  const area = document.getElementById("notebookFlashcardArea");
  if (!area || !stats.notebook.length) return;
  const item = stats.notebook[nbFlashIndex];
  area.innerHTML = `
    <div class="${nbFlashFlipped ? "flashcard flipped" : "flashcard"}" onclick="nbFlashFlipped = !nbFlashFlipped; renderNotebookFlashcard();">
      ${!nbFlashFlipped
        ? `<p style="font-size:12px; font-weight:700; opacity:0.75;">NOTEBOOK CARD ${nbFlashIndex + 1} OF ${stats.notebook.length} • CLICK TO FLIP</p><h1 style="font-size:34px; margin:26px 0 10px;">${escapeHtml(item.word)}</h1><p style="font-size:13px; font-weight:700; color:var(--primary);">Tap card to reveal Tamil meaning & example</p>`
        : `<p style="font-size:12px; font-weight:700; opacity:0.8;">CLICK TO FLIP BACK</p><h2>${escapeHtml(item.word)} — ${escapeHtml(item.tamil)}</h2><p class="detail-row"><strong>Meaning:</strong> ${escapeHtml(item.meaning)}</p><p class="detail-row"><strong>Example:</strong> ${escapeHtml(item.example)}</p>`}
    </div>
    <div class="btn-row" style="justify-content:center;">
      <button type="button" class="btn-soft" onclick="nbFlashFlipped=false; nbFlashIndex=(nbFlashIndex-1+stats.notebook.length)%stats.notebook.length; renderNotebookFlashcard()">← Prev</button>
      <button type="button" class="btn-soft" onclick="playNativeTamilAudio(stats.notebook[${nbFlashIndex}].tamil, stats.notebook[${nbFlashIndex}].phonetic)">🔊 Tamil</button>
      <button type="button" class="btn-soft" onclick="speakCustomObject(stats.notebook[${nbFlashIndex}])">🔊 Listen All</button>
      <button type="button" class="btn-soft" onclick="nbFlashFlipped=false; nbFlashIndex=(nbFlashIndex+1)%stats.notebook.length; renderNotebookFlashcard()">Next →</button>
    </div>`;
}
function exportNotebookTxt() {
  if (!stats.notebook.length) { alert("Your notebook is empty—save a few words before exporting!"); return; }
  const lines = [
    "STEADY ENGLISH — PERSONAL VOCABULARY NOTEBOOK",
    "Learner: " + (currentUser?.email || "Guest") + " | Exported: " + new Date().toLocaleDateString(),
    "============================================================\n"
  ];
  stats.notebook.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.word} (${item.tamil})`);
    lines.push(`   Meaning: ${item.meaning}`);
    lines.push(`   Example: ${item.example}\n`);
  });
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Steady_English_Notebook.txt";
  a.click();
  URL.revokeObjectURL(url);
}
function renderNotebook() {
  const container = document.getElementById("notebookListContainer");
  if (!container) return;
  const query = (document.getElementById("nbFilterInput")?.value || "").trim().toLowerCase();
  if (!stats.notebook.length) { container.innerHTML = `<div class="word-card" style="text-align:center;"><p class="muted-text">Your personal notebook is empty. Search any word above or save words from your study cards!</p></div>`; return; }
  const filtered = stats.notebook.map((item, originalIdx) => ({ item, originalIdx })).filter(({ item }) => !query || item.word.toLowerCase().includes(query) || item.tamil.toLowerCase().includes(query) || item.meaning.toLowerCase().includes(query));
  if (!filtered.length) { container.innerHTML = `<div class="word-card" style="text-align:center;"><p class="muted-text">No notebook entries match "<strong>${escapeHtml(query)}</strong>".</p></div>`; return; }
  container.innerHTML = "";
  filtered.forEach(({ item, originalIdx }, displayIdx) => {
    const card = document.createElement("div");
    card.className = "word-card";
    card.innerHTML = `
      <div class="card-top"><h2>${displayIdx + 1}. ${escapeHtml(item.word)}</h2><button type="button" class="btn-logout" onclick="removeFromNotebook(${originalIdx})">🗑️ Remove</button></div>
      <div class="tamil-pill"><span>தமிழ்: ${escapeHtml(item.tamil)}</span><button type="button" class="tamil-play-mini" onclick="playNativeTamilAudio(stats.notebook[${originalIdx}].tamil, stats.notebook[${originalIdx}].word)">🔊 Tamil Audio</button></div>
      <p class="detail-row"><strong>Meaning:</strong> ${escapeHtml(item.meaning)}</p>
      <p class="detail-row"><strong>Example:</strong> ${escapeHtml(item.example)}</p>
      <div class="btn-row"><button type="button" class="btn-soft" onclick="speakCustomObject(stats.notebook[${originalIdx}])">🔊 Listen All</button><button type="button" class="btn-speak-partner" onclick="startInteractiveSpeakingPartner(stats.notebook[${originalIdx}], 'nb-fb-${originalIdx}')">🎙️ Practice Speaking</button></div>
      <div id="nb-fb-${originalIdx}" class="feedback-box"></div>`;
    container.appendChild(card);
  });
}

const roleplayScenarios = [
  { id: "interview", title: "🎯 Job Interview Practice", desc: "Answer common HR questions with confidence.", turns: ["Hello! Welcome to the interview. Could you briefly introduce yourself and tell me your greatest professional strength?", "That sounds impressive! Can you share an example of a challenging project or deadline you handled successfully?", "Great answer! Finally, why do you want to work with our company, and what are your future goals?"] },
  { id: "business", title: "💼 Client & Business Pitch", desc: "Negotiate pricing, strategy, and product value.", turns: ["Good morning! I'm interested in your products. What makes your business stand out in the market?", "I see. If we place a bulk order, what kind of budget or competitive pricing strategy can you offer?", "Let's finalize the schedule. How soon can your team deliver the first batch?"] },
  { id: "travel", title: "✈️ Airport & Hotel Check-In", desc: "Handle reservations, luggage, and travel plans.", turns: ["Welcome to Grand View Hotel! Do you have a reservation under your name today?", "Wonderful, I found your booking for three nights. Would you like a quiet room with a mountain view or city view?", "Here is your room key! Breakfast starts at seven in the morning. Do you need help with your luggage or local itinerary?"] },
  { id: "doctor", title: "🩺 Doctor & Health Consultation", desc: "Describe symptoms and ask about recovery.", turns: ["Hello! Please have a seat. What symptoms have you been experiencing over the last few days?", "I understand. Have you been getting enough rest and hydration, or taking any medicine so far?", "I will prescribe a mild medicine for quick recovery. Make sure to eat healthy food and follow up if needed."] }
];
let activeRoleplay = { scenario: null, turnIndex: 0 };
function initRoleplayCards() {
  const grid = document.getElementById("scenarioGrid");
  if (!grid) return;
  grid.innerHTML = "";
  roleplayScenarios.forEach(sc => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "rp-card-btn";
    btn.innerHTML = `<strong>${escapeHtml(sc.title)}</strong><div class="muted-text" style="font-size:12px; margin-top:4px;">${escapeHtml(sc.desc)}</div>`;
    btn.onclick = () => startRoleplayScenario(sc, btn);
    grid.appendChild(btn);
  });
}
function startRoleplayScenario(scenario, btnEl) {
  stopAllSpeech();
  document.querySelectorAll(".rp-card-btn").forEach(b => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  activeRoleplay = { scenario, turnIndex: 0 };
  document.getElementById("roleplayStage").style.display = "block";
  document.getElementById("rpScenarioTitle").textContent = scenario.title;
  document.getElementById("rpTurnBadge").textContent = `Turn 1 of ${scenario.turns.length}`;
  const chatBox = document.getElementById("rpChatHistory");
  const openingLine = scenario.turns[0];
  chatBox.innerHTML = `<div class="chat-msg chat-ai"><strong>🤖 AI Partner (${selectedGender === "female" ? "Female" : "Male"}):</strong> ${escapeHtml(openingLine)}</div>`;
  document.getElementById("rpStatus").textContent = "Click '🎙️ Speak My Reply' or type your response below.";
  speakCoachReply(openingLine);
}
async function speakRoleplayTurn() {
  const statusEl = document.getElementById("rpStatus");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { statusEl.textContent = "⚠️ Speech recognition requires Chrome or Edge."; return; }
  stopAllSpeech();
  statusEl.innerHTML = `🔐 Requesting microphone permission... Click <strong>Allow</strong>.`;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());
  } catch (e) {
    const inIframe = window.self !== window.top;
    statusEl.innerHTML = inIframe ? `🚫 Preview frame blocks mic popups. Click <strong>"🎙️ Full Tab (Mic)"</strong> in the top bar first!` : `🚫 Microphone blocked. Please allow mic access in your browser address bar.`;
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US"; recognition.interimResults = false;
  statusEl.innerHTML = `🎙️ <strong>Listening...</strong> Speak your reply naturally!`;
  recognition.onresult = (event) => processRoleplayReply(event.results[0][0].transcript.trim());
  recognition.onerror = (e) => { statusEl.textContent = `⚠️ Didn't catch that (${e.error}).`; };
  recognition.start();
}
function submitTypedRoleplay() {
  const input = document.getElementById("rpTextInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  processRoleplayReply(text);
}
function processRoleplayReply(userText) {
  if (!activeRoleplay.scenario) return;
  const chatBox = document.getElementById("rpChatHistory");
  const statusEl = document.getElementById("rpStatus");
  let polished = userText.charAt(0).toUpperCase() + userText.slice(1).replace(/\bi\b/g, "I");
  if (!/[.!?]$/.test(polished)) polished += ".";
  chatBox.innerHTML += `<div class="chat-msg chat-user"><strong>👤 You:</strong> ${escapeHtml(userText)}<div style="font-size:11px; color:#fde047; margin-top:4px;">✨ Polished: "${escapeHtml(polished)}"</div></div>`;
  activeRoleplay.turnIndex += 1;
  if (activeRoleplay.turnIndex < activeRoleplay.scenario.turns.length) {
    const nextAiLine = activeRoleplay.scenario.turns[activeRoleplay.turnIndex];
    document.getElementById("rpTurnBadge").textContent = `Turn ${activeRoleplay.turnIndex + 1} of ${activeRoleplay.scenario.turns.length}`;
    chatBox.innerHTML += `<div class="chat-msg chat-ai"><strong>🤖 AI Partner:</strong> ${escapeHtml(nextAiLine)}</div>`;
    chatBox.scrollTop = chatBox.scrollHeight;
    statusEl.textContent = "✅ Great response! Your AI partner is speaking...";
    celebrateTask("Roleplay Turn Completed", 20, null, "You're speaking real English in a live scenario! Reply to the next question to finish the scene.");
    speakCoachReply(nextAiLine);
  } else {
    const closingLine = "Fantastic job completing this roleplay conversation! You spoke with great confidence.";
    chatBox.innerHTML += `<div class="chat-msg chat-ai"><strong>🎉 Completed:</strong> ${closingLine}</div>`;
    chatBox.scrollTop = chatBox.scrollHeight;
    statusEl.textContent = "🏆 Roleplay Scenario Complete!";
    celebrateTask("Roleplay Pro Unlocked!", 40, "roleplay", "Incredible! You finished a full 2-way conversation. Try another scenario to master more situations!");
    speakCoachReply(closingLine);
  }
}

function switchWorkspaceTab(tab) {
  stopAllSpeech();
  document.getElementById("tabSectionStudy").style.display = tab === "study" ? "block" : "none";
  document.getElementById("tabSectionRoleplay").style.display = tab === "roleplay" ? "block" : "none";
  document.getElementById("tabSectionNotebook").style.display = tab === "notebook" ? "block" : "none";
  document.getElementById("navStudyBtn").classList.toggle("active", tab === "study");
  document.getElementById("navRoleplayBtn").classList.toggle("active", tab === "roleplay");
  document.getElementById("navNotebookBtn").classList.toggle("active", tab === "notebook");
  if (tab === "notebook") renderNotebook();
}

const categoryThemes = {
  "Daily Conversation": { icon: "💬", desc: "Everyday greetings, feelings & polite expressions", bg: "#eff6ff", border: "#bfdbfe", text: "#1e40af", solid: "#2563eb" },
  "Business & Entrepreneurship": { icon: "💼", desc: "Sales, profit, strategy & customer negotiations", bg: "#fef3c7", border: "#fde68a", text: "#92400e", solid: "#d97706" },
  "Office & Workplace": { icon: "🏢", desc: "Meetings, deadlines, teamwork & project updates", bg: "#f0fdf4", border: "#bbf7d0", text: "#166534", solid: "#16a34a" },
  "Job Interviews & Career": { icon: "🎯", desc: "Resumes, strengths, promotions & career growth", bg: "#fdf2f8", border: "#fbcfe8", text: "#9d174d", solid: "#db2777" },
  "Technology & AI": { icon: "💻", desc: "Software, automation, databases & cybersecurity", bg: "#f5f3ff", border: "#ddd6fe", text: "#5b21b6", solid: "#7c3aed" },
  "Travel & Hospitality": { icon: "✈️", desc: "Airports, hotel bookings, itineraries & directions", bg: "#ecfeff", border: "#a5f3fc", text: "#155e75", solid: "#0891b2" },
  "Health & Medical": { icon: "🩺", desc: "Doctor visits, symptoms, nutrition & recovery", bg: "#fef2f2", border: "#fecaca", text: "#991b1b", solid: "#dc2626" },
  "Academic & Education": { icon: "🎓", desc: "Classes, research, exams & study methodology", bg: "#eef2ff", border: "#c7d2fe", text: "#3730a3", solid: "#4f46e5" },
  "Finance & Banking": { icon: "💰", desc: "Savings, loans, interest rates & investments", bg: "#ecfdf5", border: "#a7f3d0", text: "#065f46", solid: "#059669" },
  "Public Speaking & Leadership": { icon: "🎤", desc: "Speeches, team leadership, clarity & persuasion", bg: "#fff7ed", border: "#fed7aa", text: "#9a3412", solid: "#ea580c" }
};

const vocabulary = {
  "Daily Conversation": {
    Beginner: [
      { word: "Happy", tamil: "மகிழ்ச்சியான", phonetic: "Magizhchiyaana", example: "She felt very happy after receiving the good news.", synonyms: ["joyful", "glad", "cheerful"] },
      { word: "Friendly", tamil: "நட்பான", phonetic: "Natpaana", example: "Our new neighbors are warm and friendly.", synonyms: ["kind", "welcoming", "sociable"] },
      { word: "Beautiful", tamil: "அழகான", phonetic: "Azhagaana", example: "We watched a beautiful sunset by the beach.", synonyms: ["lovely", "gorgeous", "stunning"] },
      { word: "Careful", tamil: "கவனமான", phonetic: "Kavanamaana", example: "Be careful while crossing the busy road.", synonyms: ["cautious", "attentive", "alert"] },
      { word: "Honest", tamil: "நேர்மையான", phonetic: "Nermaiyaana", example: "An honest person always tells the truth.", synonyms: ["truthful", "sincere", "trustworthy"] }
    ],
    Intermediate: [
      { word: "Appreciate", tamil: "பாராட்டுதல்", phonetic: "Paaraattuthal", example: "I really appreciate your help with this project.", synonyms: ["value", "cherish", "acknowledge"] },
      { word: "Comfortable", tamil: "வசதியான", phonetic: "Vasathiyaana", example: "This chair is very comfortable for long work hours.", synonyms: ["cozy", "relaxing", "pleasant"] },
      { word: "Convenient", tamil: "சௌகரியமான", phonetic: "Saukariyamaana", example: "Online banking is convenient for busy people.", synonyms: ["handy", "accessible", "practical"] },
      { word: "Recommend", tamil: "பரிந்துரை செய்", phonetic: "Parindhurai sei", example: "Can you recommend a good book to read?", synonyms: ["suggest", "advise", "endorse"] },
      { word: "Confident", tamil: "தன்னம்பிக்கையான", phonetic: "Thannambikkaiyaana", example: "I am confident that we will succeed.", synonyms: ["assured", "self-reliant", "certain"] }
    ],
    Advanced: [
      { word: "Articulate", tamil: "தெளிவாகப் பேசக்கூடிய", phonetic: "Thelivaaga pesakkoodiya", example: "She is an articulate speaker who explains ideas clearly.", synonyms: ["eloquent", "fluent", "expressive"] },
      { word: "Compassionate", tamil: "இரக்கமுள்ள", phonetic: "Irakkamulla", example: "A good doctor is always compassionate toward patients.", synonyms: ["empathetic", "caring", "kindhearted"] },
      { word: "Meticulous", tamil: "மிகவும் நுணுக்கமான", phonetic: "Migavum nunukkamaana", example: "He keeps meticulous records of every expense.", synonyms: ["thorough", "precise", "detailed"] },
      { word: "Resilient", tamil: "மீண்டு எழும் திறன் கொண்ட", phonetic: "Meendu ezhum thiran konda", example: "Children are remarkably resilient after setbacks.", synonyms: ["adaptable", "strong", "tough"] },
      { word: "Persuasive", tamil: "நம்பவைக்கும் திறன் கொண்ட", phonetic: "Nambavaikkum thiran konda", example: "Her persuasive argument convinced the entire team.", synonyms: ["convincing", "compelling", "influential"] }
    ]
  },
  "Business & Entrepreneurship": {
    Beginner: [
      { word: "Profit", tamil: "லாபம்", phonetic: "Laabam", example: "The company made a steady profit this year.", synonyms: ["gain", "earnings", "return"] },
      { word: "Customer", tamil: "வாடிக்கையாளர்", phonetic: "Vaadikkaiyaalar", example: "Every customer deserves polite and fast service.", synonyms: ["client", "buyer", "consumer"] },
      { word: "Product", tamil: "தயாரிப்பு", phonetic: "Thayaarippu", example: "We are launching a new product next month.", synonyms: ["item", "merchandise", "goods"] },
      { word: "Market", tamil: "சந்தை", phonetic: "Sandhai", example: "Demand in the local market is growing fast.", synonyms: ["marketplace", "industry", "sector"] },
      { word: "Business", tamil: "வணிகம்", phonetic: "Vanigam", example: "She started her own small business last year.", synonyms: ["company", "enterprise", "commerce"] }
    ],
    Intermediate: [
      { word: "Revenue", tamil: "வருவாய்", phonetic: "Varuvaai", example: "Monthly revenue increased by twenty percent.", synonyms: ["income", "turnover", "proceeds"] },
      { word: "Investment", tamil: "முதலீடு", phonetic: "Muthaleedu", example: "Education is the best investment for your future.", synonyms: ["funding", "capital", "venture"] },
      { word: "Negotiation", tamil: "பேச்சுவார்த்தை", phonetic: "Pechuvaarthai", example: "The contract was signed after hours of negotiation.", synonyms: ["discussion", "bargaining", "dialogue"] },
      { word: "Strategy", tamil: "வியூகம்", phonetic: "Viyoogam", example: "We need a clear marketing strategy for growth.", synonyms: ["plan", "approach", "blueprint"] },
      { word: "Budget", tamil: "வரவு செலவுத் திட்டம்", phonetic: "Varavu selavu thittam", example: "We must complete the event within our budget.", synonyms: ["allocation", "allowance", "financial plan"] }
    ],
    Advanced: [
      { word: "Entrepreneurship", tamil: "தொழில்முனைவு", phonetic: "Thozhilmunaivu", example: "Entrepreneurship requires creativity and smart planning.", synonyms: ["enterprise", "innovation", "leadership"] },
      { word: "Acquisition", tamil: "கையகப்படுத்துதல்", phonetic: "Kaiyagappaduthuthal", example: "The acquisition of the startup expanded their reach.", synonyms: ["purchase", "takeover", "buyout"] },
      { word: "Sustainable", tamil: "நிலையான", phonetic: "Nilaiyaana", example: "Companies are investing in sustainable energy.", synonyms: ["eco-friendly", "viable", "long-term"] },
      { word: "Competitive", tamil: "போட்டித்தன்மை கொண்ட", phonetic: "Pottithanmai konda", example: "We offer competitive prices without lowering quality.", synonyms: ["ambitious", "rival", "strong"] },
      { word: "Diversification", tamil: "பல்வகைப்படுத்தல்", phonetic: "Palvagaippaduthal", example: "Diversification helps reduce financial risk.", synonyms: ["expansion", "variety", "branching out"] }
    ]
  },
  "Office & Workplace": {
    Beginner: [
      { word: "Meeting", tamil: "கூட்டம்", phonetic: "Koottam", example: "Our team meeting starts at ten in the morning.", synonyms: ["gathering", "conference", "session"] },
      { word: "Manager", tamil: "மேலாளர்", phonetic: "Melaalar", example: "Please send the report to your manager.", synonyms: ["supervisor", "director", "leader"] },
      { word: "Employee", tamil: "ஊழியர்", phonetic: "Oozhiyar", example: "Every employee received a training manual.", synonyms: ["worker", "staff member", "associate"] },
      { word: "Project", tamil: "திட்டம்", phonetic: "Thittam", example: "We finished the website project ahead of time.", synonyms: ["assignment", "task", "initiative"] },
      { word: "Report", tamil: "அறிக்கை", phonetic: "Arikkai", example: "She submitted the weekly sales report on Friday.", synonyms: ["summary", "document", "statement"] }
    ],
    Intermediate: [
      { word: "Deadline", tamil: "காலக்கெடு", phonetic: "Kaalakkedu", example: "The deadline for this assignment is tomorrow evening.", synonyms: ["due date", "time limit", "cutoff"] },
      { word: "Colleague", tamil: "சக ஊழியர்", phonetic: "Saga oozhiyar", example: "My colleague helped me fix the spreadsheet error.", synonyms: ["coworker", "teammate", "partner"] },
      { word: "Presentation", tamil: "விளக்கக்காட்சி", phonetic: "Vilakkakkaatchi", example: "He gave a clear presentation to the clients.", synonyms: ["demonstration", "talk", "briefing"] },
      { word: "Feedback", tamil: "பின்னூட்டம்", phonetic: "Pinnoottam", example: "Constructive feedback helps us improve our work.", synonyms: ["response", "evaluation", "input"] },
      { word: "Schedule", tamil: "கால அட்டவணை", phonetic: "Kaala attavanai", example: "Let me check my schedule before confirming.", synonyms: ["timetable", "agenda", "calendar"] }
    ],
    Advanced: [
      { word: "Delegation", tamil: "பொறுப்புப் பகிர்வு", phonetic: "Poruppu pagirvu", example: "Effective delegation saves time for team leaders.", synonyms: ["assignment", "empowerment", "distribution"] },
      { word: "Collaboration", tamil: "கூட்டுழைப்பு", phonetic: "Koottuzhaippu", example: "Close collaboration between teams led to success.", synonyms: ["teamwork", "cooperation", "partnership"] },
      { word: "Accountability", tamil: "பொறுப்புடைமை", phonetic: "Poruppudaimai", example: "Clear roles improve accountability in the workplace.", synonyms: ["responsibility", "ownership", "reliability"] },
      { word: "Productivity", tamil: "உற்பத்தித்திறன்", phonetic: "Urpathithiran", example: "Taking short breaks can boost your productivity.", synonyms: ["efficiency", "output", "performance"] },
      { word: "Implementation", tamil: "செயல்படுத்தல்", phonetic: "Seyalpaduthal", example: "The implementation of the new software went smoothly.", synonyms: ["execution", "application", "rollout"] }
    ]
  },
  "Job Interviews & Career": {
    Beginner: [
      { word: "Resume", tamil: "சுயவிவரக் குறிப்பு", phonetic: "Suyavivara kurippu", example: "Update your resume before applying for the job.", synonyms: ["CV", "profile", "bio"] },
      { word: "Skill", tamil: "திறமை", phonetic: "Thiramai", example: "Communication is an essential skill for every career.", synonyms: ["ability", "talent", "expertise"] },
      { word: "Salary", tamil: "சம்பளம்", phonetic: "Sambalam", example: "The company offers a good starting salary.", synonyms: ["pay", "wages", "income"] },
      { word: "Experience", tamil: "அனுபவம்", phonetic: "Anubavam", example: "She has three years of teaching experience.", synonyms: ["background", "practice", "knowledge"] },
      { word: "Goal", tamil: "இலக்கு", phonetic: "Ilakku", example: "My main goal is to become a software engineer.", synonyms: ["target", "aim", "objective"] }
    ],
    Intermediate: [
      { word: "Strength", tamil: "தனித்திறன்", phonetic: "Thanithiran", example: "Problem solving is my greatest professional strength.", synonyms: ["advantage", "asset", "forte"] },
      { word: "Qualification", tamil: "தகுதி", phonetic: "Thaguthi", example: "A college degree is the minimum qualification required.", synonyms: ["credential", "eligibility", "certificate"] },
      { word: "Opportunity", tamil: "வாய்ப்பு", phonetic: "Vaaippu", example: "This internship is a great learning opportunity.", synonyms: ["chance", "opening", "prospect"] },
      { word: "Achievement", tamil: "சாதனை", phonetic: "Saadhanai", example: "Winning the national award was a proud achievement.", synonyms: ["accomplishment", "success", "triumph"] },
      { word: "Promotion", tamil: "பதவி உயர்வு", phonetic: "Padhavi uyarvu", example: "Hard work earned him a promotion to senior analyst.", synonyms: ["advancement", "upgrade", "elevation"] }
    ],
    Advanced: [
      { word: "Proficiency", tamil: "புலமை", phonetic: "Pulamai", example: "The role requires high proficiency in spoken English.", synonyms: ["mastery", "competence", "fluency"] },
      { word: "Initiative", tamil: "முன்முயற்சி", phonetic: "Munmuyarchi", example: "Employers value workers who take initiative.", synonyms: ["drive", "enterprise", "leadership"] },
      { word: "Adaptability", tamil: "சூழலுக்கு ஏற்ப மாறும் திறன்", phonetic: "Soozhalukku erpa maarum thiran", example: "Adaptability helps professionals thrive in fast changes.", synonyms: ["flexibility", "versatility", "resilience"] },
      { word: "Competency", tamil: "தனித்திறன் தகுதி", phonetic: "Thanithiran thaguthi", example: "Technical competency is tested during the interview.", synonyms: ["capability", "aptitude", "skillfulness"] },
      { word: "Mentorship", tamil: "வழிகாட்டுதல்", phonetic: "Vazhikaattuthal", example: "Good mentorship accelerates career growth.", synonyms: ["guidance", "coaching", "advising"] }
    ]
  },
  "Technology & AI": {
    Beginner: [
      { word: "Computer", tamil: "கணினி", phonetic: "Kanini", example: "I use my computer every day for work and study.", synonyms: ["PC", "laptop", "workstation"] },
      { word: "Internet", tamil: "இணையம்", phonetic: "Inaiyam", example: "The internet connects people across the world.", synonyms: ["web", "online network", "cyberspace"] },
      { word: "Website", tamil: "இணையதளம்", phonetic: "Inaiyathalam", example: "Visit our website for more information.", synonyms: ["webpage", "portal", "site"] },
      { word: "Mobile", tamil: "கைபேசி", phonetic: "Kaipesi", example: "She checked her messages on her mobile phone.", synonyms: ["cellphone", "smartphone", "handset"] },
      { word: "Software", tamil: "மென்பொருள்", phonetic: "Menporul", example: "Make sure you update your software regularly.", synonyms: ["program", "application", "system"] }
    ],
    Intermediate: [
      { word: "Database", tamil: "தரவுத்தளம்", phonetic: "Tharavuthalam", example: "Customer details are stored safely in the database.", synonyms: ["data bank", "repository", "archive"] },
      { word: "Automation", tamil: "தானியங்குபடுத்தல்", phonetic: "Thaaniyangupaduthal", example: "Automation reduces repetitive manual tasks.", synonyms: ["mechanization", "self-operation", "robotics"] },
      { word: "Application", tamil: "செயலி", phonetic: "Seyali", example: "This mobile application helps you learn English.", synonyms: ["app", "program", "tool"] },
      { word: "Programming", tamil: "நிரலாக்கம்", phonetic: "Niralaakkam", example: "JavaScript is essential for web programming.", synonyms: ["coding", "development", "scripting"] },
      { word: "Artificial", tamil: "செயற்கையான", phonetic: "Seyarkaiyaana", example: "Artificial intelligence is transforming healthcare.", synonyms: ["synthetic", "simulated", "man-made"] }
    ],
    Advanced: [
      { word: "Algorithm", tamil: "படிமுறைத் தீர்வு", phonetic: "Padimurai theervu", example: "Search engines use an algorithm to rank pages.", synonyms: ["formula", "procedure", "rule set"] },
      { word: "Infrastructure", tamil: "உள்கட்டமைப்பு", phonetic: "Ulkattamaippu", example: "Cloud infrastructure supports millions of users.", synonyms: ["framework", "foundation", "architecture"] },
      { word: "Cybersecurity", tamil: "இணையப் பாதுகாப்பு", phonetic: "Inaiya paathukaappu", example: "Strong passwords are vital for cybersecurity.", synonyms: ["digital security", "data protection", "safety"] },
      { word: "Optimization", tamil: "மேம்படுத்தல்", phonetic: "Membaduthal", example: "Code optimization made the app load twice as fast.", synonyms: ["enhancement", "refinement", "tuning"] },
      { word: "Architecture", tamil: "கட்டமைப்பு வடிவமைப்பு", phonetic: "Kattamaippu vadivamaippu", example: "The system architecture handles high traffic easily.", synonyms: ["structure", "design", "layout"] }
    ]
  },
  "Travel & Hospitality": {
    Beginner: [
      { word: "Airport", tamil: "விமான நிலையம்", phonetic: "Vimaana nilaiyam", example: "We arrived at the airport two hours early.", synonyms: ["airfield", "terminal", "aerodrome"] },
      { word: "Ticket", tamil: "பயணச்சீட்டு", phonetic: "Payanacheettu", example: "Keep your train ticket ready for inspection.", synonyms: ["pass", "voucher", "boarding pass"] },
      { word: "Hotel", tamil: "தங்கும் விடுதி", phonetic: "Thangum viduthi", example: "Our hotel room had a view of the mountains.", synonyms: ["inn", "lodge", "resort"] },
      { word: "Journey", tamil: "பயணம்", phonetic: "Payanam", example: "The train journey took six hours.", synonyms: ["trip", "voyage", "expedition"] },
      { word: "Luggage", tamil: "பயணப் பொதிகள்", phonetic: "Payana pothigal", example: "Do not leave your luggage unattended.", synonyms: ["baggage", "suitcases", "bags"] }
    ],
    Intermediate: [
      { word: "Reservation", tamil: "முன்பதிவு", phonetic: "Munpathivu", example: "I made a dinner reservation for seven o'clock.", synonyms: ["booking", "appointment", "arrangement"] },
      { word: "Destination", tamil: "சேருமிடம்", phonetic: "Serumidam", example: "Ooty is a popular holiday destination.", synonyms: ["goal", "stop", "location"] },
      { word: "Departure", tamil: "புறப்பாடு", phonetic: "Purappaadu", example: "Check the screen for your flight departure gate.", synonyms: ["exit", "takeoff", "leaving"] },
      { word: "Accommodation", tamil: "தங்குமிடம்", phonetic: "Thangumidam", example: "We booked affordable accommodation near the station.", synonyms: ["lodging", "housing", "quarters"] },
      { word: "Adventure", tamil: "சாகசம்", phonetic: "Saagasam", example: "Trekking in the forest was an exciting adventure.", synonyms: ["escapade", "quest", "exploit"] }
    ],
    Advanced: [
      { word: "Itinerary", tamil: "பயணத் திட்டம்", phonetic: "Payana thittam", example: "Our itinerary includes visits to three museums.", synonyms: ["schedule", "route", "travel plan"] },
      { word: "Expedition", tamil: "ஆய்வுப் பயணம்", phonetic: "Aaivu payanam", example: "Scientists joined an expedition to Antarctica.", synonyms: ["mission", "exploration", "quest"] },
      { word: "Hospitality", tamil: "விருந்தோம்பல்", phonetic: "Virundhombal", example: "The local people are famous for their warm hospitality.", synonyms: ["warmth", "generosity", "friendliness"] },
      { word: "Accessibility", tamil: "அணுகல்தன்மை", phonetic: "Anugalthanmai", example: "The station improved accessibility for all travelers.", synonyms: ["availability", "ease of access", "convenience"] },
      { word: "Navigation", tamil: "வழிகாட்டுதல்", phonetic: "Vazhikaattuthal", example: "GPS navigation helped us find the shortest route.", synonyms: ["guidance", "steering", "direction"] }
    ]
  },
  "Health & Medical": {
    Beginner: [
      { word: "Healthy", tamil: "ஆரோக்கியமான", phonetic: "Aarokkiyamaana", example: "Eating fresh vegetables keeps your body healthy.", synonyms: ["fit", "well", "strong"] },
      { word: "Medicine", tamil: "மருந்து", phonetic: "Marundhu", example: "Take your medicine after eating breakfast.", synonyms: ["remedy", "medication", "treatment"] },
      { word: "Exercise", tamil: "உடற்பயிற்சி", phonetic: "Udarpayirchi", example: "Daily exercise improves energy and mood.", synonyms: ["workout", "training", "activity"] },
      { word: "Hospital", tamil: "மருத்துவமனை", phonetic: "Maruthuvamanai", example: "The new hospital has modern medical equipment.", synonyms: ["clinic", "medical center", "infirmary"] },
      { word: "Doctor", tamil: "மருத்துவர்", phonetic: "Maruthuvar", example: "The doctor advised him to drink more water.", synonyms: ["physician", "specialist", "medic"] }
    ],
    Intermediate: [
      { word: "Nutrition", tamil: "ஊட்டச்சத்து", phonetic: "Oottachathu", example: "Good nutrition is vital for growing children.", synonyms: ["nourishment", "diet", "sustenance"] },
      { word: "Symptom", tamil: "நோய் அறிகுறி", phonetic: "Noi ariguri", example: "A sore throat is a common symptom of a cold.", synonyms: ["sign", "indication", "warning"] },
      { word: "Recovery", tamil: "குணமடைதல்", phonetic: "Kunamadaithal", example: "Proper rest speeds up recovery after fever.", synonyms: ["healing", "improvement", "restoration"] },
      { word: "Immunity", tamil: "நோய் எதிர்ப்பு சக்தி", phonetic: "Noi edhirppu sakthi", example: "Vitamin C helps strengthen your immunity.", synonyms: ["resistance", "protection", "defense"] },
      { word: "Prevention", tamil: "தடுப்பு நடவடிக்கை", phonetic: "Thaduppu nadavadikkai", example: "Prevention is always better than cure.", synonyms: ["precaution", "protection", "safeguard"] }
    ],
    Advanced: [
      { word: "Diagnosis", tamil: "நோய் கண்டறிதல்", phonetic: "Noi kandarithal", example: "Early diagnosis leads to more effective treatment.", synonyms: ["identification", "assessment", "analysis"] },
      { word: "Therapeutic", tamil: "சிகிச்சை அளிக்கும்", phonetic: "Sigichai alikkum", example: "Listening to calm music has a therapeutic effect.", synonyms: ["healing", "curative", "soothing"] },
      { word: "Wellbeing", tamil: "நல்வாழ்வு", phonetic: "Nalvaazhvu", example: "Mental wellbeing is just as important as physical health.", synonyms: ["welfare", "health", "happiness"] },
      { word: "Rehabilitation", tamil: "மறுவாழ்வு சிகிச்சை", phonetic: "Maruvaazhvu sigichai", example: "Physical rehabilitation helped him walk again.", synonyms: ["therapy", "restoration", "recovery"] },
      { word: "Hydration", tamil: "நீர்ச்சத்து பராமரிப்பு", phonetic: "Neerchathu paraamarippu", example: "Proper hydration is essential during hot summers.", synonyms: ["moisture", "fluid intake", "water balance"] }
    ]
  },
  "Academic & Education": {
    Beginner: [
      { word: "Student", tamil: "மாணவர்", phonetic: "Maanavar", example: "Every student asked thoughtful questions in class.", synonyms: ["learner", "pupil", "scholar"] },
      { word: "Teacher", tamil: "ஆசிரியர்", phonetic: "Aasiriyar", example: "Our English teacher explains grammar simply.", synonyms: ["instructor", "educator", "tutor"] },
      { word: "Library", tamil: "நூலகம்", phonetic: "Noolagam", example: "I borrow science books from the library every week.", synonyms: ["book room", "archive", "study hall"] },
      { word: "Lesson", tamil: "பாடம்", phonetic: "Paadam", example: "Today's lesson is about building daily habits.", synonyms: ["class", "chapter", "topic"] },
      { word: "Exam", tamil: "தேர்வு", phonetic: "Thervu", example: "She studied hard for her final mathematics exam.", synonyms: ["test", "assessment", "evaluation"] }
    ],
    Intermediate: [
      { word: "Knowledge", tamil: "அறிவு", phonetic: "Arivu", example: "Reading books expands your general knowledge.", synonyms: ["wisdom", "understanding", "learning"] },
      { word: "Research", tamil: "ஆராய்ச்சி", phonetic: "Aaraaichi", example: "The professor published new research on climate.", synonyms: ["study", "investigation", "inquiry"] },
      { word: "Assignment", tamil: "ஒப்படைப்புப் பணி", phonetic: "Oppadaippu pani", example: "We must submit our history assignment on Monday.", synonyms: ["homework", "project", "task"] },
      { word: "Certificate", tamil: "சான்றிதழ்", phonetic: "Saandridhazh", example: "He received a certificate after finishing the course.", synonyms: ["diploma", "credential", "award"] },
      { word: "Discipline", tamil: "ஒழுக்கம்", phonetic: "Ozhukkam", example: "Self-discipline is the secret to mastering a language.", synonyms: ["self-control", "focus", "order"] }
    ],
    Advanced: [
      { word: "Curriculum", tamil: "பாடத்திட்டம்", phonetic: "Paadathittam", example: "The school added coding to its curriculum.", synonyms: ["syllabus", "program", "coursework"] },
      { word: "Comprehension", tamil: "புரிந்துகொள்ளும் திறன்", phonetic: "Purindhukollum thiran", example: "Listening practice improves reading comprehension.", synonyms: ["understanding", "grasp", "insight"] },
      { word: "Methodology", tamil: "செயல்முறை", phonetic: "Seyalmurai", example: "Modern teaching methodology encourages active speaking.", synonyms: ["approach", "technique", "system"] },
      { word: "Hypothesis", tamil: "கருதுகோள்", phonetic: "Karudhukol", example: "Scientists tested their hypothesis in the laboratory.", synonyms: ["theory", "assumption", "premise"] },
      { word: "Dissertation", tamil: "ஆய்வுக் கட்டுரை", phonetic: "Aaivu katturai", example: "She wrote her doctoral dissertation on renewable energy.", synonyms: ["thesis", "treatise", "monograph"] }
    ]
  },
  "Finance & Banking": {
    Beginner: [
      { word: "Money", tamil: "பணம்", phonetic: "Panam", example: "Saving money every month builds security.", synonyms: ["cash", "currency", "funds"] },
      { word: "Bank", tamil: "வங்கி", phonetic: "Vangi", example: "I visited the bank to open a savings account.", synonyms: ["financial institution", "lender", "vault"] },
      { word: "Save", tamil: "சேமி", phonetic: "Semi", example: "Try to save twenty percent of your monthly income.", synonyms: ["keep", "store", "set aside"] },
      { word: "Price", tamil: "விலை", phonetic: "Vilai", example: "The price of solar panels has dropped recently.", synonyms: ["cost", "rate", "amount"] },
      { word: "Bill", tamil: "கட்டண ரசீது", phonetic: "Kattana raseedhu", example: "He paid the electricity bill using his phone.", synonyms: ["invoice", "receipt", "statement"] }
    ],
    Intermediate: [
      { word: "Savings", tamil: "சேமிப்பு", phonetic: "Semippu", example: "Emergency savings protect you during unexpected events.", synonyms: ["reserves", "nest egg", "funds"] },
      { word: "Interest", tamil: "வட்டி", phonetic: "Vatti", example: "This savings account offers four percent interest.", synonyms: ["return", "yield", "rate"] },
      { word: "Expense", tamil: "செலவு", phonetic: "Selavu", example: "Tracking every daily expense helps control spending.", synonyms: ["cost", "outflow", "expenditure"] },
      { word: "Loan", tamil: "கடன்", phonetic: "Kadan", example: "They took a small loan to expand their shop.", synonyms: ["credit", "advance", "financing"] },
      { word: "Transaction", tamil: "பணப் பரிவர்த்தனை", phonetic: "Pana parivarthanai", example: "Every digital transaction sends an instant alert.", synonyms: ["exchange", "payment", "transfer"] }
    ],
    Advanced: [
      { word: "Portfolio", tamil: "முதலீட்டுத் தொகுப்பு", phonetic: "Muthaleettu thoguppu", example: "A balanced portfolio includes stocks and bonds.", synonyms: ["holdings", "assets", "investments"] },
      { word: "Inflation", tamil: "பணவீக்கம்", phonetic: "Panaveekkam", example: "Inflation increases the cost of everyday groceries.", synonyms: ["price rise", "escalation", "cost surge"] },
      { word: "Liquidity", tamil: "பணப்புழக்கம்", phonetic: "Panappuzhakkam", example: "Businesses need good liquidity to pay bills on time.", synonyms: ["cash flow", "available funds", "solvency"] },
      { word: "Dividend", tamil: "பங்கு லாபம்", phonetic: "Pangu laabam", example: "Shareholders received an annual dividend payment.", synonyms: ["payout", "share", "bonus"] },
      { word: "Asset", tamil: "சொத்து", phonetic: "Sothu", example: "Property and gold are considered valuable assets.", synonyms: ["resource", "holding", "capital"] }
    ]
  },
  "Public Speaking & Leadership": {
    Beginner: [
      { word: "Voice", tamil: "குரல்", phonetic: "Kural", example: "Speak in a clear voice so everyone can hear you.", synonyms: ["tone", "speech", "sound"] },
      { word: "Leader", tamil: "தலைவர்", phonetic: "Thalaivar", example: "A good leader listens carefully to the team.", synonyms: ["guide", "captain", "chief"] },
      { word: "Team", tamil: "குழு", phonetic: "Kuzhu", example: "Our team celebrated finishing the project early.", synonyms: ["group", "crew", "squad"] },
      { word: "Idea", tamil: "யோசனை", phonetic: "Yosanai", example: "She shared a creative idea during the discussion.", synonyms: ["thought", "concept", "plan"] },
      { word: "Listen", tamil: "கவனி", phonetic: "Kavani", example: "Great speakers also know how to listen.", synonyms: ["hear", "attend", "pay attention"] }
    ],
    Intermediate: [
      { word: "Audience", tamil: "பார்வையாளர்கள்", phonetic: "Paarvaiyaalargal", example: "The audience applauded at the end of her speech.", synonyms: ["listeners", "crowd", "spectators"] },
      { word: "Confidence", tamil: "தன்னம்பிக்கை", phonetic: "Thannambikkai", example: "Practicing daily builds speaking confidence.", synonyms: ["assurance", "poise", "self-belief"] },
      { word: "Inspire", tamil: "ஊக்கப்படுத்து", phonetic: "Ookkapaduthu", example: "True leaders inspire others to do their best.", synonyms: ["motivate", "encourage", "uplift"] },
      { word: "Clarity", tamil: "தெளிவு", phonetic: "Thelivu", example: "Clarity is more important than using big words.", synonyms: ["clearness", "precision", "simplicity"] },
      { word: "Decision", tamil: "முடிவு", phonetic: "Mudivu", example: "Making a calm decision under pressure is a skill.", synonyms: ["choice", "verdict", "resolution"] }
    ],
    Advanced: [
      { word: "Charisma", tamil: "வசீகர ஆளுமை", phonetic: "Vaseegara aalumai", example: "Her natural charisma captivated the entire hall.", synonyms: ["charm", "magnetism", "presence"] },
      { word: "Diplomacy", tamil: "சாதுரியம்", phonetic: "Saadhuriyam", example: "He handled the disagreement with great diplomacy.", synonyms: ["tact", "politeness", "grace"] },
      { word: "Visionary", tamil: "தொலைநோக்குப் பார்வை கொண்டவர்", phonetic: "Tholainokku paarvai kondavar", example: "A visionary leader plans ten years ahead.", synonyms: ["innovator", "pioneer", "forward-thinker"] },
      { word: "Consensus", tamil: "ஒருமித்த கருத்து", phonetic: "Orumitha karuthu", example: "The committee reached a consensus after discussion.", synonyms: ["agreement", "unity", "harmony"] },
      { word: "Eloquence", tamil: "நாவன்மை", phonetic: "Naavanmai", example: "He spoke with remarkable eloquence and warmth.", synonyms: ["fluency", "expressiveness", "articulacy"] }
    ]
  }
};

let currentWordsData = [];
let currentViewMode = "list";
let categoryLayoutMode = "cards";
let flashcardIndex = 0;
let flashcardFlipped = false;
let activeTamilAudio = null;

function initSelectors() {
  renderCategoryViews();
  if (window.self === window.top) {
    const unlockBtn = document.getElementById("unlockMicTabBtn");
    if (unlockBtn) unlockBtn.style.display = "none";
  }
}
function switchCategoryLayout(mode) {
  categoryLayoutMode = mode;
  document.getElementById("catCardsModeBtn").classList.toggle("active", mode === "cards");
  document.getElementById("catTableModeBtn").classList.toggle("active", mode === "table");
  if (!document.getElementById("category").value) {
    document.getElementById("categoryCardsGrid").style.display = mode === "cards" ? "grid" : "none";
    document.getElementById("categoryTableWrapper").style.display = mode === "table" ? "block" : "none";
  }
}
function renderCategoryViews() {
  const cardsGrid = document.getElementById("categoryCardsGrid");
  const tbody = document.getElementById("categoryTableBody");
  if (!cardsGrid || !tbody) return;
  cardsGrid.innerHTML = ""; tbody.innerHTML = "";
  const currentLvl = document.getElementById("level")?.value || "Beginner";
  Object.keys(vocabulary).forEach(cat => {
    const theme = categoryThemes[cat];
    const samples = vocabulary[cat][currentLvl].slice(0, 3).map(w => w.word).join(" • ");
    const card = document.createElement("div");
    card.className = "cat-visual-card";
    card.style.setProperty("--cat-solid", theme.solid);
    card.style.setProperty("--cat-bg", theme.bg);
    card.style.setProperty("--cat-text", theme.text);
    card.onclick = () => focusSingleCategory(cat);
    card.innerHTML = `
      <div class="cat-card-left">
        <div class="cat-icon-box">${theme.icon}</div>
        <div><div class="cat-card-title">${escapeHtml(cat)}</div><div class="cat-card-desc">${escapeHtml(theme.desc)}</div><div class="cat-card-samples">${escapeHtml(samples)}</div></div>
      </div>
      <button type="button" class="select-row-btn" style="--cat-solid:${theme.solid};">Focus →</button>`;
    cardsGrid.appendChild(card);

    const tr = document.createElement("tr");
    tr.className = "cat-row";
    tr.onclick = () => focusSingleCategory(cat);
    tr.innerHTML = `
      <td><span class="cat-badge" style="--cat-bg:${theme.bg}; --cat-border:${theme.border}; --cat-text:${theme.text};"><span>${theme.icon}</span><span>${escapeHtml(cat)}</span></span></td>
      <td class="cat-desc-cell">${escapeHtml(theme.desc)}</td>
      <td class="sample-tag">${escapeHtml(samples)}</td>
      <td style="text-align:right;"><button type="button" class="select-row-btn" style="--cat-solid:${theme.solid};">Select →</button></td>`;
    tbody.appendChild(tr);
  });
}
function focusSingleCategory(cat) {
  const theme = categoryThemes[cat];
  document.getElementById("category").value = cat;
  document.getElementById("categoryCardsGrid").style.display = "none";
  document.getElementById("categoryTableWrapper").style.display = "none";
  document.getElementById("catLayoutToggle").style.display = "none";
  document.getElementById("resetCatBtn").style.display = "inline-block";
  const banner = document.getElementById("focusedCategoryBanner");
  banner.style.display = "flex";
  banner.style.setProperty("--cat-solid", theme.solid);
  banner.innerHTML = `<div class="focused-cat-info"><strong>${theme.icon} ${escapeHtml(cat)} (Focused)</strong><span>${escapeHtml(theme.desc)}</span></div><button type="button" class="select-row-btn" style="--cat-solid:${theme.solid};" onclick="showAllCategories()">🔄 Switch Category</button>`;
  document.getElementById("status").textContent = `Focused on "${cat}". Click "✨ Generate 5 Study Words" to start!`;
}
function showAllCategories() {
  document.getElementById("category").value = "";
  document.getElementById("focusedCategoryBanner").style.display = "none";
  document.getElementById("resetCatBtn").style.display = "none";
  document.getElementById("catLayoutToggle").style.display = "inline-flex";
  document.getElementById("categoryCardsGrid").style.display = categoryLayoutMode === "cards" ? "grid" : "none";
  document.getElementById("categoryTableWrapper").style.display = categoryLayoutMode === "table" ? "block" : "none";
  renderCategoryViews();
  document.getElementById("status").textContent = "All 10 categories are visible. Click any topic to focus on it!";
}
function selectLevel(level, el) {
  document.getElementById("level").value = level;
  document.querySelectorAll("#levelPills .lvl-btn").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
  renderCategoryViews();
}
function openStandaloneTab() {
  const blob = new Blob([document.documentElement.outerHTML], { type: "text/html" });
  window.open(URL.createObjectURL(blob), "_blank");
}

function playNativeTamilAudio(tamilText, phoneticText, onDone) {
  stopTamilAudioOnly();
  const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ta&q=${encodeURIComponent(tamilText)}`;
  const audio = new Audio(ttsUrl);
  activeTamilAudio = audio;
  audio.onended = () => { activeTamilAudio = null; if (onDone) onDone(); };
  audio.onerror = () => {
    activeTamilAudio = null;
    const tamilVoice = allVoices.find(v => v.lang.toLowerCase().includes("ta"));
    const utter = new SpeechSynthesisUtterance(tamilVoice ? tamilText : (phoneticText || tamilText));
    if (tamilVoice) { utter.voice = tamilVoice; utter.lang = tamilVoice.lang; }
    utter.pitch = getSelectedPitch(); utter.rate = 0.88;
    utter.onend = () => { if (onDone) onDone(); };
    utter.onerror = () => { if (onDone) onDone(); };
    window.speechSynthesis.speak(utter);
  };
  audio.play().catch(() => audio.onerror());
}
function stopTamilAudioOnly() { if (activeTamilAudio) { activeTamilAudio.pause(); activeTamilAudio.currentTime = 0; activeTamilAudio = null; } }
let speechState = { activeItem: null, activeBtnId: null, step: 0, isPlaying: false, isPaused: false };
const stepLabels = ["Word", "Tamil Meaning", "English Meaning", "Example Sentence", "Similar Words"];
function resetAllCardButtons() { document.querySelectorAll(".toggle-speech-btn").forEach(btn => { btn.style.display = "none"; btn.textContent = "⏹ Stop"; }); }
function speakCustomObject(item, customBtnId = "searchStopBtn") {
  speechState.isPaused = true; window.speechSynthesis.cancel(); stopTamilAudioOnly(); resetAllCardButtons();
  speechState = { activeItem: item, activeBtnId: customBtnId, step: 0, isPlaying: true, isPaused: false };
  runGenericSpeechQueue();
}
function startFreshCardSpeech(cardIndex) { speakCustomObject(currentWordsData[cardIndex], `toggle-btn-${cardIndex}`); }
function runGenericSpeechQueue() {
  const status = document.getElementById("status");
  const toggleBtn = document.getElementById(speechState.activeBtnId);
  const item = speechState.activeItem;
  const engVoice = getSelectedEnglishVoice();
  if (!item || speechState.step >= stepLabels.length) {
    speechState.isPlaying = false; speechState.isPaused = false; speechState.step = 0;
    if (toggleBtn) toggleBtn.style.display = "none";
    if (item && status) status.textContent = `✅ Finished reading "${item.word}"!`;
    celebrateTask(`Listened to "${item.word}"`, 10, "listener", "Great ear training! Now click 'Practice Speaking' to pronounce it yourself!");
    return;
  }
  speechState.isPlaying = true; speechState.isPaused = false;
  if (toggleBtn) { toggleBtn.style.display = "inline-block"; toggleBtn.textContent = "⏹ Stop"; }
  if (status) status.textContent = `🔊 Reading "${item.word}" (${selectedGender === "female" ? "Female" : "Male"}) — ${stepLabels[speechState.step]}...`;
  if (speechState.step === 1) {
    playNativeTamilAudio(item.tamil, item.phonetic || item.word, () => { if (!speechState.isPaused) { speechState.step += 1; runGenericSpeechQueue(); } });
    return;
  }
  const scripts = { 0: `${item.word}.`, 2: `Meaning: ${item.meaning}.`, 3: `Example: ${item.example}.`, 4: `Similar words: ${(item.synonyms || []).join(", ")}.` };
  const utter = new SpeechSynthesisUtterance(scripts[speechState.step]);
  if (engVoice) utter.voice = engVoice;
  utter.lang = "en-US"; utter.pitch = getSelectedPitch(); utter.rate = getSelectedRate();
  utter.onend = () => { if (!speechState.isPaused) { speechState.step += 1; runGenericSpeechQueue(); } };
  utter.onerror = (e) => { if (speechState.isPaused || e.error === "interrupted" || e.error === "canceled") return; speechState.step += 1; runGenericSpeechQueue(); };
  window.speechSynthesis.speak(utter);
}
function toggleCustomStopResume(btnId = "searchStopBtn") {
  const status = document.getElementById("status");
  const toggleBtn = document.getElementById(btnId);
  if (speechState.isPlaying) {
    speechState.isPaused = true; speechState.isPlaying = false; window.speechSynthesis.cancel(); stopTamilAudioOnly();
    if (toggleBtn) toggleBtn.textContent = "▶ Play Again";
    if (status) status.textContent = `⏸️ Paused at ${stepLabels[speechState.step]}. Click "Play Again" to continue.`;
  } else if (speechState.isPaused) { runGenericSpeechQueue(); }
}
function toggleStopResume(cardIndex) { toggleCustomStopResume(`toggle-btn-${cardIndex}`); }
function stopAllSpeech() { speechState.isPaused = true; speechState.isPlaying = false; if ("speechSynthesis" in window) window.speechSynthesis.cancel(); stopTamilAudioOnly(); resetAllCardButtons(); }

function speakCoachReply(text, onFinished) {
  if (!("speechSynthesis" in window)) { if (onFinished) onFinished(); return; }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const engVoice = getSelectedEnglishVoice();
  if (engVoice) utter.voice = engVoice;
  utter.lang = "en-US"; utter.pitch = getSelectedPitch(); utter.rate = getSelectedRate();
  utter.onend = () => { if (onFinished) onFinished(); };
  utter.onerror = () => { if (onFinished) onFinished(); };
  window.speechSynthesis.speak(utter);
}
function computeSpeechMatchScore(spokenText, targetExample, targetWord) {
  const clean = s => s.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean);
  const spokenWords = clean(spokenText);
  const refWords = clean(targetExample);
  if (!spokenWords.length) return 0;
  let hits = 0;
  refWords.forEach(rw => { if (spokenWords.includes(rw)) hits += 1; });
  const exampleOverlap = Math.round((hits / Math.max(1, refWords.length)) * 100);
  const hasTarget = spokenWords.includes(targetWord.toLowerCase());
  if (hasTarget && spokenWords.length >= 4 && exampleOverlap < 70) return Math.min(95, 78 + spokenWords.length * 2);
  return hasTarget ? Math.max(82, exampleOverlap) : Math.min(55, exampleOverlap);
}
async function startInteractiveSpeakingPartner(item, feedbackId) {
  const feedbackEl = document.getElementById(feedbackId);
  feedbackEl.style.display = "block";
  stopAllSpeech();
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { feedbackEl.innerHTML = `<span style="color:#dc2626;">⚠️ Speech recognition requires Google Chrome or Edge.</span>`; return; }
  feedbackEl.innerHTML = `<div style="color:var(--primary); font-weight:700;">🔐 Asking device for microphone permission... Click <strong>Allow</strong>.</div>`;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());
  } catch (err) {
    const inIframe = window.self !== window.top;
    feedbackEl.innerHTML = `<div style="color:#ef4444; font-weight:700; margin-bottom:6px;">🚫 Microphone blocked${inIframe ? " by preview frame" : ""}.</div>${inIframe ? `<button type="button" class="primary-cta" onclick="openStandaloneTab()">🚀 Open Full Tab & Allow Microphone</button>` : "Allow microphone in your browser address bar and try again."}`;
    return;
  }
  const promptText = `Let's practice! Please say a sentence using the word ${item.word}.`;
  feedbackEl.innerHTML = `<div style="color:#8b5cf6; font-weight:700;">🗣️ Speaking Partner: "${escapeHtml(promptText)}"</div>`;
  speakCoachReply(promptText, () => {
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US"; recognition.interimResults = false;
    feedbackEl.innerHTML = `<div style="color:#10b981; font-weight:700;">🎙️ Listening now! Say your sentence with "<strong>${escapeHtml(item.word)}</strong>"...</div>`;
    recognition.onresult = (event) => {
      const userSpoken = event.results[0][0].transcript.trim();
      const result = analyzeAndCorrectSentence(userSpoken, item);
      const score = computeSpeechMatchScore(userSpoken, item.example, item.word);
      const badgeClass = score >= 75 ? "match-high" : "match-mid";
      feedbackEl.innerHTML = `
        <div style="margin-bottom:6px;">👤 <strong>You said:</strong> "${escapeHtml(userSpoken)}" <span class="match-badge ${badgeClass}">${score}% Fluency Match</span></div>
        <div style="color:${result.color}; font-weight:700; margin-bottom:6px;">🤖 ${escapeHtml(result.coachReply)}</div>
        <div style="background:rgba(99, 102, 241, 0.12); padding:8px 10px; border-radius:8px;">✨ <strong>Corrected Sentence:</strong> "${escapeHtml(result.corrected)}"</div>`;
      speakCoachReply(`${result.spokenFeedback} Here is the natural way to say it: ${result.corrected}`);
      if (result.passed) celebrateTask(`Spoke "${item.word}" Out Loud!`, 25, "speaker", "Your spoken confidence is growing! Try speaking the next word on your list.");
    };
    recognition.onerror = (e) => { feedbackEl.innerHTML = `<div style="color:#ef4444;">⚠️ Didn't catch voice (${escapeHtml(e.error)}). Click Practice Speaking again.</div>`; };
    recognition.start();
  });
}
function analyzeAndCorrectSentence(rawText, item) {
  let polished = rawText.charAt(0).toUpperCase() + rawText.slice(1).replace(/\bi\b/g, "I");
  if (!/[.!?]$/.test(polished)) polished += ".";
  const escapedTarget = item.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hasTargetWord = new RegExp(`\\b${escapedTarget}\\b`, "i").test(rawText);
  if (!hasTargetWord) return { passed: false, color: "#f59e0b", coachReply: `Good effort, but try including the word "${item.word}" in your sentence!`, spokenFeedback: `Good effort, but try including the word ${item.word}.`, corrected: item.example };
  return { passed: true, color: "#10b981", coachReply: `Excellent! Clear usage of "${item.word}".`, spokenFeedback: `Excellent! Your sentence sounds great.`, corrected: polished };
}
function checkTypedSentence(index) {
  const item = currentWordsData[index];
  const input = document.getElementById(`sent-input-${index}`);
  const feedbackEl = document.getElementById(`feedback-${index}`);
  feedbackEl.style.display = "block";
  if (!input.value.trim()) return;
  const res = analyzeAndCorrectSentence(input.value.trim(), item);
  feedbackEl.innerHTML = `<div style="color:${res.color}; font-weight:700;">${escapeHtml(res.coachReply)}</div><div>✨ <strong>Corrected:</strong> "${escapeHtml(res.corrected)}"</div>`;
  if (res.passed) celebrateTask("Sentence Crafted!", 15, "writer", "Writing your own sentences locks new words into your memory forever!");
}

function selectFiveWords(category, level) {
  let available = vocabulary[category][level];
  let key = `learned_${currentUser?.email || "guest"}_${category}_${level}`;
  let used = JSON.parse(safeGetItem(key) || "[]");
  let remaining = available.filter(item => !used.includes(item.word));
  if (remaining.length < 5) { safeRemoveItem(key); remaining = [...available]; }
  remaining.sort(() => Math.random() - 0.5);
  const picked = remaining.slice(0, 5);
  safeSetItem(key, JSON.stringify([...new Set([...used, ...picked.map(i => i.word)])]));
  return picked;
}
async function getWordDetails(wordObj) {
  try {
    let response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(wordObj.word)}`);
    if (!response.ok) throw new Error("Unavailable");
    let data = await response.json();
    let entry = data[0];
    let meanings = entry.meanings || [];
    let definitions = meanings.flatMap(m => m.definitions || []);
    let firstDefinition = definitions[0] || {};
    let apiSynonyms = [...new Set([...meanings.flatMap(m => m.synonyms || []), ...definitions.flatMap(d => d.synonyms || [])])];
    return { word: wordObj.word, tamil: wordObj.tamil, phonetic: wordObj.phonetic, meaning: firstDefinition.definition || "Clear everyday definition from Steady study library.", example: firstDefinition.example || wordObj.example, synonyms: apiSynonyms.length > 0 ? apiSynonyms.slice(0, 4) : wordObj.synonyms };
  } catch (e) { return { ...wordObj, meaning: "Clear everyday definition from Steady study library." }; }
}
function switchView(mode) {
  currentViewMode = mode;
  document.getElementById("listViewBtn").classList.toggle("active", mode === "list");
  document.getElementById("flashcardViewBtn").classList.toggle("active", mode === "flashcard");
  renderCurrentView();
}
function renderCurrentView() {
  let output = document.getElementById("output");
  output.innerHTML = "";
  if (currentViewMode === "list") currentWordsData.forEach((item, index) => displayWordCard(item, index));
  else renderFlashcardMode();
}
function displayWordCard(item, index) {
  let output = document.getElementById("output");
  let card = document.createElement("div");
  card.className = "word-card";
  const isSaved = stats.notebook.some(n => n.word.toLowerCase() === item.word.toLowerCase());
  card.innerHTML = `
    <div class="card-top"><h2>${index + 1}. ${escapeHtml(item.word)}</h2><button type="button" id="nb-save-${index}" class="btn-soft btn-nb-save ${isSaved ? "saved" : ""}" onclick="saveItemToNotebook(currentWordsData[${index}], 'nb-save-${index}')">${isSaved ? "✅ Saved in Notebook" : "📓 Save to Notebook"}</button></div>
    <div class="tamil-pill"><span>தமிழ்: ${escapeHtml(item.tamil)} <small style="font-weight:400;">(${escapeHtml(item.phonetic)})</small></span><button type="button" class="tamil-play-mini" onclick="playNativeTamilAudio(currentWordsData[${index}].tamil, currentWordsData[${index}].phonetic)">🔊 Tamil Audio</button></div>
    <p class="detail-row"><strong>Meaning:</strong> ${escapeHtml(item.meaning)}</p>
    <p class="detail-row"><strong>Example:</strong> ${escapeHtml(item.example)}</p>
    <p class="detail-row"><strong>Similar words:</strong> ${escapeHtml(item.synonyms.join(", "))}</p>
    <div class="btn-row"><button type="button" class="btn-soft" onclick="startFreshCardSpeech(${index})">🔊 Listen Full Card</button><button type="button" id="toggle-btn-${index}" class="btn-soft toggle-speech-btn" style="display:none;" onclick="toggleStopResume(${index})">⏹ Stop</button><button type="button" class="btn-speak-partner" onclick="startInteractiveSpeakingPartner(currentWordsData[${index}], 'feedback-${index}')">🎙️ Practice Speaking</button></div>
    <div class="practice-panel"><div class="sentence-input-row"><input type="text" id="sent-input-${index}" placeholder="Or type a sentence using '${escapeHtml(item.word)}'..." onkeydown="if(event.key==='Enter') checkTypedSentence(${index})" /><button type="button" class="btn-soft" onclick="checkTypedSentence(${index})">✍️ Check Text</button></div><div id="feedback-${index}" class="feedback-box"></div></div>`;
  output.appendChild(card);
}
function renderFlashcardMode() {
  let output = document.getElementById("output");
  if (!currentWordsData.length) return;
  let item = currentWordsData[flashcardIndex];
  let card = document.createElement("div");
  card.className = flashcardFlipped ? "flashcard flipped" : "flashcard";
  card.onclick = () => { flashcardFlipped = !flashcardFlipped; renderFlashcardMode(); };
  card.innerHTML = !flashcardFlipped
    ? `<p style="font-size:12px; font-weight:700; opacity:0.75;">FLASHCARD ${flashcardIndex + 1} OF ${currentWordsData.length} • CLICK TO FLIP</p><h1 style="font-size:36px; margin:28px 0 12px;">${escapeHtml(item.word)}</h1><p style="color:var(--primary); font-size:13px; font-weight:700;">Tap card to reveal Tamil meaning & example</p>`
    : `<p style="font-size:12px; font-weight:700; opacity:0.8;">CLICK TO FLIP BACK</p><h2>${escapeHtml(item.word)} — ${escapeHtml(item.tamil)}</h2><p class="detail-row"><strong>Meaning:</strong> ${escapeHtml(item.meaning)}</p><p class="detail-row"><strong>Example:</strong> ${escapeHtml(item.example)}</p>`;
  let nav = document.createElement("div");
  nav.className = "btn-row"; nav.style.justifyContent = "center";
  nav.innerHTML = `
    <button type="button" class="btn-soft" onclick="flashcardFlipped=false; flashcardIndex=(flashcardIndex-1+currentWordsData.length)%currentWordsData.length; renderFlashcardMode()">← Prev</button>
    <button type="button" class="btn-soft" onclick="playNativeTamilAudio(currentWordsData[${flashcardIndex}].tamil, currentWordsData[${flashcardIndex}].phonetic)">🔊 Tamil</button>
    <button type="button" class="btn-soft" onclick="startFreshCardSpeech(${flashcardIndex})">🔊 Listen All</button>
    <button type="button" class="btn-soft" onclick="flashcardFlipped=false; flashcardIndex=(flashcardIndex+1)%currentWordsData.length; renderFlashcardMode()">Next →</button>`;
  output.append(card, nav);
}
function setupQuizControls() {
  document.getElementById("quizContainer").innerHTML = `<div class="quiz-card"><h3 style="margin-top:0;">🎯 Practice Quiz (+10 XP per correct answer)</h3><button type="button" class="primary-cta" onclick="startQuiz('tamil')">Tamil Meaning Quiz</button><button type="button" class="btn-soft" style="margin-left:8px;" onclick="startQuiz('blank')">Fill-in-the-Blank Quiz</button></div>`;
}
function startQuiz(mode) {
  stopAllSpeech();
  let quizContainer = document.getElementById("quizContainer");
  let currentQuestion = 0; let roundScore = 0;
  function renderQuestion() {
    quizContainer.innerHTML = "";
    if (currentQuestion >= currentWordsData.length) {
      stats.quizzes += 1; updateDashboard();
      quizContainer.innerHTML = `<div class="quiz-card"><h3>Quiz Completed! 🎉</h3><p>You scored <strong>${roundScore} / ${currentWordsData.length}</strong>.</p><button type="button" class="primary-cta" onclick="setupQuizControls()">Try Another Quiz</button></div>`;
      celebrateTask(`Quiz Finished (${roundScore}/${currentWordsData.length})!`, roundScore * 10, "quiz", "Sharp memory! Jump into AI Roleplay next to use these words in real conversation.");
      return;
    }
    let target = currentWordsData[currentQuestion];
    let card = document.createElement("div"); card.className = "quiz-card";
    let correctAnswer = mode === "tamil" ? `${target.tamil} (${target.phonetic})` : target.word;
    let options = mode === "tamil" ? [...new Set(currentWordsData.map(w => `${w.tamil} (${w.phonetic})`))] : [...new Set(currentWordsData.map(w => w.word))];
    options.sort(() => Math.random() - 0.5);
    const escapedWord = target.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    card.innerHTML = `<p class="muted-text" style="font-size:12px;">QUESTION ${currentQuestion + 1} OF ${currentWordsData.length}</p><h3>${mode === "tamil" ? `What is the Tamil meaning of "${escapeHtml(target.word)}"?` : `Fill in the blank: "${escapeHtml(target.example.replace(new RegExp(escapedWord, "gi"), "______"))}"`}</h3>`;
    let answered = false;
    options.forEach(opt => {
      let optBtn = document.createElement("button"); optBtn.type = "button"; optBtn.className = "quiz-option"; optBtn.textContent = opt;
      optBtn.onclick = () => {
        if (answered) return; answered = true; stats.totalQuestions += 1;
        if (opt === correctAnswer) { optBtn.classList.add("correct"); roundScore += 1; stats.correct += 1; }
        else { optBtn.classList.add("wrong"); Array.from(card.querySelectorAll(".quiz-option")).forEach(b => { if (b.textContent === correctAnswer) b.classList.add("correct"); }); }
        updateDashboard();
        let nextBtn = document.createElement("button"); nextBtn.type = "button"; nextBtn.className = "primary-cta"; nextBtn.style.marginTop = "10px";
        nextBtn.textContent = currentQuestion + 1 < currentWordsData.length ? "Next Question →" : "See Results";
        nextBtn.onclick = () => { currentQuestion += 1; renderQuestion(); };
        card.appendChild(nextBtn);
      };
      card.appendChild(optBtn);
    });
    quizContainer.appendChild(card);
  }
  renderQuestion();
}
async function generateWords() {
  let category = document.getElementById("category").value;
  let level = document.getElementById("level").value;
  let output = document.getElementById("output");
  let status = document.getElementById("status");
  let button = document.getElementById("generateBtn");
  if (!category) { status.textContent = "⚠️ Please click a category card or row above first!"; return; }
  stopAllSpeech(); output.innerHTML = ""; document.getElementById("quizContainer").innerHTML = "";
  button.disabled = true; status.textContent = `Loading 5 ${level} study words for ${category}...`;
  try {
    let selectedWords = selectFiveWords(category, level);
    currentWordsData = await Promise.all(selectedWords.map(w => getWordDetails(w)));
    flashcardIndex = 0; flashcardFlipped = false;
    document.getElementById("viewToggleBar").style.display = "flex";
    renderCurrentView();
    stats.learned += currentWordsData.length;
    setupQuizControls();
    status.textContent = `Showing 5 ${level} words in ${category}. Listen, speak, or take the quiz below!`;
    celebrateTask("5 New Study Words Unlocked!", 10, null, "Your daily vocabulary set is ready! Listen to the pronunciation and practice speaking each word.");
  } catch (e) { status.textContent = "Something went wrong. Please try again."; }
  finally { button.disabled = false; }
}

initTheme();
initSelectors();
initRoleplayCards();
const savedSession = safeGetItem("steady_active_user");
if (savedSession) { try { loginSuccess(JSON.parse(savedSession)); } catch (e) { safeRemoveItem("steady_active_user"); } }
