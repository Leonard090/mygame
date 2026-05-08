const PASSWORD = "123";

const SUPABASE_URL = "https://ekvusinkzmydiwodazzg.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_Xi19dcmmuGh5qLizgM-InA_7HYVxtLx";

const supabaseClient = window.supabase?.createClient
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const lockScreen = document.querySelector("#lock-screen");
const arcadeScreen = document.querySelector("#arcade-screen");
const display = document.querySelector("#calc-display");
let pieceIdCounter = 0;
let activeGame = "menu";
let currentUser = null;
let currentProfile = null;
let isGuest = false;
const calculator = {
  display: "0",
  entry: "0",
  firstValue: null,
  operator: null,
  waitingForSecond: false,
  justCalculated: false,
};

document.querySelector(".calc-grid").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit) {
    inputDigit(button.dataset.digit);
  } else if (button.dataset.action === "clear") {
    clearCalculator();
  } else if (button.dataset.action === "backspace") {
    backspaceCalculator();
  } else if (button.dataset.action === "decimal") {
    inputDecimal();
  } else if (button.dataset.action === "percent") {
    inputPercent();
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action === "enter") {
    pressEquals();
  }

  updateDisplay();
});

window.addEventListener("keydown", (event) => {
  if (!lockScreen.classList.contains("active")) return;
  if (/^\d$/.test(event.key)) {
    inputDigit(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    pressEquals();
  } else if (event.key === "Backspace") {
    backspaceCalculator();
  } else if (event.key.toLowerCase() === "c" || event.key === "Escape") {
    clearCalculator();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === ".") {
    inputDecimal();
  } else if (event.key === "%") {
    inputPercent();
  }
  updateDisplay();
});

function updateDisplay() {
  display.textContent = calculator.display;
}

function inputDigit(digit) {
  if (calculator.waitingForSecond || calculator.justCalculated || calculator.display === "Error") {
    calculator.entry = digit;
    calculator.display = calculator.operator && !calculator.justCalculated
      ? `${formatCalculatorNumber(calculator.firstValue)}${calculator.operator}${calculator.entry}`
      : calculator.entry;
    calculator.waitingForSecond = false;
    calculator.justCalculated = false;
    return;
  }
  calculator.entry = calculator.entry === "0"
    ? digit
    : `${calculator.entry}${digit}`.slice(0, 12);
  calculator.display = calculator.operator
    ? `${formatCalculatorNumber(calculator.firstValue)}${calculator.operator}${calculator.entry}`
    : calculator.entry;
}

function inputDecimal() {
  if (calculator.waitingForSecond || calculator.justCalculated || calculator.display === "Error") {
    calculator.entry = "0.";
    calculator.display = calculator.operator && !calculator.justCalculated
      ? `${formatCalculatorNumber(calculator.firstValue)}${calculator.operator}${calculator.entry}`
      : calculator.entry;
    calculator.waitingForSecond = false;
    calculator.justCalculated = false;
    return;
  }
  if (!calculator.entry.includes(".")) {
    calculator.entry += ".";
    calculator.display = calculator.operator
      ? `${formatCalculatorNumber(calculator.firstValue)}${calculator.operator}${calculator.entry}`
      : calculator.entry;
  }
}

function chooseOperator(operator) {
  const current = Number(calculator.entry);
  if (Number.isNaN(current)) return;

  if (calculator.operator && !calculator.waitingForSecond) {
    const result = calculate(calculator.firstValue, current, calculator.operator);
    if (result === null) {
      showCalculatorError();
      return;
    }
    calculator.firstValue = result;
    calculator.entry = formatCalculatorNumber(result);
  } else {
    calculator.firstValue = current;
  }

  calculator.operator = operator;
  calculator.display = `${formatCalculatorNumber(calculator.firstValue)}${operator}`;
  calculator.waitingForSecond = true;
  calculator.justCalculated = false;
}

function pressEquals() {
  if (calculator.entry === PASSWORD && calculator.operator === null) {
    unlockArcade();
    return;
  }

  if (!calculator.operator || calculator.waitingForSecond) return;
  const secondValue = Number(calculator.entry);
  const result = calculate(calculator.firstValue, secondValue, calculator.operator);
  if (result === null) {
    showCalculatorError();
    return;
  }

  calculator.display = formatCalculatorNumber(result);
  calculator.entry = calculator.display;
  calculator.firstValue = null;
  calculator.operator = null;
  calculator.waitingForSecond = false;
  calculator.justCalculated = true;
}

function inputPercent() {
  if (calculator.display === "Error") return;
  const current = Number(calculator.entry);
  if (Number.isNaN(current)) return;
  calculator.entry = formatCalculatorNumber(current / 100);
  calculator.display = calculator.operator
    ? `${formatCalculatorNumber(calculator.firstValue)}${calculator.operator}${calculator.entry}`
    : calculator.entry;
}

function backspaceCalculator() {
  if (calculator.waitingForSecond || calculator.justCalculated || calculator.display === "Error") {
    calculator.entry = "0";
    calculator.display = "0";
    calculator.waitingForSecond = false;
    calculator.justCalculated = false;
    return;
  }
  calculator.entry = calculator.entry.length > 1 ? calculator.entry.slice(0, -1) : "0";
  calculator.display = calculator.operator
    ? `${formatCalculatorNumber(calculator.firstValue)}${calculator.operator}${calculator.entry}`
    : calculator.entry;
}

function clearCalculator() {
  calculator.display = "0";
  calculator.entry = "0";
  calculator.firstValue = null;
  calculator.operator = null;
  calculator.waitingForSecond = false;
  calculator.justCalculated = false;
}

function calculate(first, second, operator) {
  if (operator === "+") return first + second;
  if (operator === "-") return first - second;
  if (operator === "*") return first * second;
  if (operator === "/") return second === 0 ? null : first / second;
  return second;
}

function formatCalculatorNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  const fixed = Math.abs(value) >= 100000000000 || (Math.abs(value) > 0 && Math.abs(value) < 0.000001)
    ? value.toExponential(6)
    : Number(value.toFixed(8)).toString();
  return fixed.length > 12 ? Number(value).toPrecision(8) : fixed;
}

function showCalculatorError() {
  calculator.display = "Error";
  calculator.entry = "0";
  calculator.firstValue = null;
  calculator.operator = null;
  calculator.waitingForSecond = false;
  calculator.justCalculated = true;
}

function unlockArcade() {
  lockScreen.classList.remove("active");
  arcadeScreen.classList.add("active");
  if (!currentUser && !isGuest) {
    setAuthMessage("Log in to save scores, or continue as guest.");
  }
}

document.querySelectorAll("[data-game]").forEach((button) => {
  button.addEventListener("click", () => showGame(button.dataset.game));
});

function showGame(game) {
  activeGame = game;
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.game === game);
  });
  document.querySelectorAll(".game-view").forEach((view) => view.classList.remove("active"));
  document.querySelector(`#${game}-view`)?.classList.add("active");
  if (game === "leaderboards") refreshLeaderboard();
}

const authStatusLabel = document.querySelector("#auth-status-label");
const authMessage = document.querySelector("#auth-message");
const signupForm = document.querySelector("#signup-form");
const loginForm = document.querySelector("#login-form");
const logoutButton = document.querySelector("#logout-button");
const guestButton = document.querySelector("#guest-button");
const leaderboardTypeEl = document.querySelector("#leaderboard-type");
const leaderboardModeEl = document.querySelector("#leaderboard-mode");
const leaderboardRefresh = document.querySelector("#leaderboard-refresh");
const leaderboardBody = document.querySelector("#leaderboard-body");
const leaderboardMessage = document.querySelector("#leaderboard-message");

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  signUpUser();
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loginUser();
});

logoutButton.addEventListener("click", logoutUser);
guestButton.addEventListener("click", continueAsGuest);
leaderboardTypeEl.addEventListener("change", () => {
  leaderboardModeEl.style.display = leaderboardTypeEl.value === "minesweeper" ? "" : "none";
  refreshLeaderboard();
});
leaderboardModeEl.addEventListener("change", refreshLeaderboard);
leaderboardRefresh.addEventListener("click", refreshLeaderboard);

async function initSupabaseAuth() {
  if (!supabaseClient) {
    setAuthMessage("Supabase is unavailable. You can still play as guest.");
    updateAuthStatus();
    return;
  }

  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;
    currentUser = data.session?.user || null;
    currentProfile = currentUser ? await getCurrentProfile() : null;
    isGuest = false;
    updateAuthStatus();
  } catch (error) {
    setAuthMessage(`Auth load failed: ${cleanSupabaseError(error)}`);
  }

  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session?.user || null;
    currentProfile = currentUser ? await getCurrentProfile() : null;
    if (currentUser) isGuest = false;
    updateAuthStatus();
  });
}

async function signUpUser() {
  if (!supabaseClient) {
    setAuthMessage("Supabase is unavailable. Try guest mode.");
    return;
  }

  const username = document.querySelector("#signup-username").value.trim();
  const email = document.querySelector("#signup-email").value.trim();
  const password = document.querySelector("#signup-password").value;
  if (!username || !email || !password) return;

  try {
    setAuthMessage("Creating account...");
    const { data, error } = await supabaseClient.auth.signUp({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error("Sign up did not return a user.");
    await createProfile(data.user.id, username);
    currentUser = data.user;
    currentProfile = { id: data.user.id, username };
    isGuest = false;
    updateAuthStatus();
    setAuthMessage("Account created. If email confirmation is enabled, confirm your email before logging in.");
    signupForm.reset();
  } catch (error) {
    setAuthMessage(`Sign-up failed: ${cleanSupabaseError(error)}`);
  }
}

async function loginUser() {
  if (!supabaseClient) {
    setAuthMessage("Supabase is unavailable. Try guest mode.");
    return;
  }

  const email = document.querySelector("#login-email").value.trim();
  const password = document.querySelector("#login-password").value;
  try {
    setAuthMessage("Logging in...");
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    currentUser = data.user;
    currentProfile = await getCurrentProfile();
    isGuest = false;
    updateAuthStatus();
    setAuthMessage("Logged in. Scores will be saved.");
    loginForm.reset();
  } catch (error) {
    setAuthMessage(`Login failed: ${cleanSupabaseError(error)}`);
  }
}

async function logoutUser() {
  if (supabaseClient) {
    const { error } = await supabaseClient.auth.signOut();
    if (error) setAuthMessage(`Logout failed: ${cleanSupabaseError(error)}`);
  }
  currentUser = null;
  currentProfile = null;
  isGuest = false;
  updateAuthStatus();
}

function continueAsGuest() {
  currentUser = null;
  currentProfile = null;
  isGuest = true;
  updateAuthStatus();
  setAuthMessage("Guest mode active. Scores will not be saved.");
}

async function createProfile(userId, username) {
  const { error } = await supabaseClient
    .from("profiles")
    .insert({ id: userId, username });
  if (error) throw error;
}

async function getCurrentProfile() {
  if (!supabaseClient || !currentUser) return null;
  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id, username, created_at")
    .eq("id", currentUser.id)
    .maybeSingle();
  if (error) {
    setAuthMessage(`Profile load failed: ${cleanSupabaseError(error)}`);
    return null;
  }
  return data;
}

async function saveMinesweeperBestTime(mode, seconds) {
  if (!canSaveScores()) return { saved: false, guest: isGuest };
  try {
    const { data, error } = await supabaseClient
      .from("minesweeper_records")
      .select("best_time_seconds")
      .eq("user_id", currentUser.id)
      .eq("mode", mode)
      .maybeSingle();
    if (error) throw error;
    if (data && Number(data.best_time_seconds) <= seconds) return { saved: false, improved: false };
    const { error: saveError } = await supabaseClient
      .from("minesweeper_records")
      .upsert({
        user_id: currentUser.id,
        mode,
        best_time_seconds: seconds,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,mode" });
    if (saveError) throw saveError;
    return { saved: true };
  } catch (error) {
    mineMessage.textContent = `Win saved locally, but database save failed: ${cleanSupabaseError(error)}`;
    return { saved: false, error };
  }
}

async function saveBlockBlastHighScore(score) {
  if (!canSaveScores()) return { saved: false, guest: isGuest };
  try {
    const { data, error } = await supabaseClient
      .from("block_blast_records")
      .select("high_score")
      .eq("user_id", currentUser.id)
      .maybeSingle();
    if (error) throw error;
    if (data && Number(data.high_score) >= score) return { saved: false, improved: false };
    const { error: saveError } = await supabaseClient
      .from("block_blast_records")
      .upsert({
        user_id: currentUser.id,
        high_score: score,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
    if (saveError) throw saveError;
    return { saved: true };
  } catch (error) {
    blockMessage.textContent = `Score not saved: ${cleanSupabaseError(error)}`;
    return { saved: false, error };
  }
}

async function saveTetrisHighScore(score) {
  if (!canSaveScores()) return { saved: false, guest: isGuest };
  try {
    const { data, error } = await supabaseClient
      .from("tetris_records")
      .select("high_score")
      .eq("user_id", currentUser.id)
      .maybeSingle();
    if (error) throw error;
    if (data && Number(data.high_score) >= score) return { saved: false, improved: false };
    const { error: saveError } = await supabaseClient
      .from("tetris_records")
      .upsert({
        user_id: currentUser.id,
        high_score: score,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
    if (saveError) throw saveError;
    return { saved: true };
  } catch (error) {
    tetrisMessage.textContent = `Score not saved: ${cleanSupabaseError(error)}`;
    return { saved: false, error };
  }
}

async function incrementPongWins(mode) {
  if (!canSaveScores()) return { saved: false, guest: isGuest };
  try {
    const { data, error } = await supabaseClient
      .from("pong_records")
      .select("wins")
      .eq("user_id", currentUser.id)
      .eq("mode", mode)
      .maybeSingle();
    if (error) throw error;
    const wins = (data?.wins || 0) + 1;
    const { error: saveError } = await supabaseClient
      .from("pong_records")
      .upsert({
        user_id: currentUser.id,
        mode,
        wins,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,mode" });
    if (saveError) throw saveError;
    return { saved: true, wins };
  } catch (error) {
    pongMessage.textContent = `Win not saved: ${cleanSupabaseError(error)}`;
    return { saved: false, error };
  }
}

async function loadLeaderboard(type, mode) {
  if (!supabaseClient) throw new Error("Supabase is unavailable.");
  if (type === "minesweeper") return loadSimpleLeaderboard("minesweeper_records", "best_time_seconds", true, mode);
  if (type === "block_blast") return loadSimpleLeaderboard("block_blast_records", "high_score", false);
  if (type === "tetris") return loadSimpleLeaderboard("tetris_records", "high_score", false);
  if (type === "pong") return loadPongLeaderboard();
  return [];
}

async function loadSimpleLeaderboard(table, valueColumn, ascending, mode) {
  let query = supabaseClient
    .from(table)
    .select(`${valueColumn}, updated_at, profiles(username)`)
    .order(valueColumn, { ascending })
    .limit(100);
  if (mode) query = query.eq("mode", mode);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((row) => ({
    username: row.profiles?.username || "Unknown",
    value: row[valueColumn],
    updated_at: row.updated_at,
  }));
}

async function loadPongLeaderboard() {
  const { data, error } = await supabaseClient
    .from("pong_records")
    .select("mode, wins, updated_at, profiles(username)")
    .limit(10000);
  if (error) throw error;
  const byUser = new Map();
  (data || []).forEach((row) => {
    const username = row.profiles?.username || "Unknown";
    if (!byUser.has(username)) {
      byUser.set(username, { username, Easy: 0, Medium: 0, Hard: 0, Impossible: 0, updated_at: row.updated_at });
    }
    const record = byUser.get(username);
    record[row.mode] = row.wins || 0;
    if (!record.updated_at || new Date(row.updated_at) > new Date(record.updated_at)) record.updated_at = row.updated_at;
  });
  return [...byUser.values()]
    .sort((a, b) => (b.Impossible - a.Impossible) || (b.Hard - a.Hard) || (b.Medium - a.Medium) || (b.Easy - a.Easy))
    .slice(0, 100)
    .map((row) => ({
      username: row.username,
      value: `I ${row.Impossible} / H ${row.Hard} / M ${row.Medium} / E ${row.Easy}`,
      updated_at: row.updated_at,
    }));
}

async function refreshLeaderboard() {
  const type = leaderboardTypeEl.value;
  const mode = leaderboardModeEl.value;
  leaderboardModeEl.style.display = type === "minesweeper" ? "" : "none";
  leaderboardBody.innerHTML = "";
  leaderboardMessage.textContent = "Loading leaderboard...";
  try {
    const rows = await loadLeaderboard(type, type === "minesweeper" ? mode : undefined);
    renderLeaderboard(rows, type);
    leaderboardMessage.textContent = rows.length ? "Top 100 loaded." : "No scores yet.";
  } catch (error) {
    leaderboardMessage.textContent = `Leaderboard load failed: ${cleanSupabaseError(error)}`;
  }
}

function renderLeaderboard(rows, type) {
  leaderboardBody.innerHTML = "";
  rows.forEach((row, index) => {
    const tr = document.createElement("tr");
    const value = type === "minesweeper" ? `${Number(row.value).toFixed(3)}s` : row.value;
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(row.username)}</td>
      <td>${escapeHtml(String(value))}</td>
      <td>${formatDate(row.updated_at)}</td>
    `;
    leaderboardBody.append(tr);
  });
}

function canSaveScores() {
  return Boolean(supabaseClient && currentUser && !isGuest);
}

function updateAuthStatus() {
  if (currentUser) {
    authStatusLabel.textContent = `Logged in: ${currentProfile?.username || currentUser.email || "Player"}`;
    return;
  }
  authStatusLabel.textContent = isGuest ? "Guest mode" : "Logged out";
}

function setAuthMessage(message) {
  authMessage.textContent = message;
}

function cleanSupabaseError(error) {
  const message = error?.message || String(error);
  if (message.includes("duplicate") || error?.code === "23505") return "That username is already taken.";
  return message;
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "--";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;",
  }[char]));
}

const mineLevels = {
  Easy: [9, 9, 10],
  Medium: [16, 16, 40],
  Hard: [16, 30, 99],
};

const mineState = {
  level: "Easy",
  rows: 9,
  cols: 9,
  mines: 10,
  board: [],
  revealed: [],
  flagged: [],
  started: false,
  startedAt: null,
  savedWin: false,
  over: false,
  won: false,
};

const mineBoardEl = document.querySelector("#mine-board");
const mineLevelEl = document.querySelector("#mine-level");
const mineLevelLabel = document.querySelector("#mine-level-label");
const mineCounter = document.querySelector("#mine-counter");
const flagCounter = document.querySelector("#flag-counter");
const mineMessage = document.querySelector("#mine-message");

mineLevelEl.addEventListener("change", () => resetMines(mineLevelEl.value));
document.querySelector("#mine-reset").addEventListener("click", () => resetMines(mineState.level));

function resetMines(level = "Easy") {
  const [rows, cols, mines] = mineLevels[level];
  Object.assign(mineState, {
    level,
    rows,
    cols,
    mines,
    board: Array.from({ length: rows }, () => Array(cols).fill(0)),
    revealed: Array.from({ length: rows }, () => Array(cols).fill(false)),
    flagged: Array.from({ length: rows }, () => Array(cols).fill(false)),
    started: false,
    startedAt: null,
    savedWin: false,
    over: false,
    won: false,
  });
  mineLevelEl.value = level;
  mineMessage.textContent = "First reveal guarantees a safe 3x3 opening.";
  renderMines();
}

function buildMineBoard(firstRow, firstCol) {
  const safe = new Set();
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = firstRow + dr;
      const c = firstCol + dc;
      if (inMineBounds(r, c)) safe.add(`${r},${c}`);
    }
  }

  const choices = [];
  for (let r = 0; r < mineState.rows; r++) {
    for (let c = 0; c < mineState.cols; c++) {
      if (!safe.has(`${r},${c}`)) choices.push([r, c]);
    }
  }

  shuffle(choices);
  mineState.board = Array.from({ length: mineState.rows }, () => Array(mineState.cols).fill(0));
  choices.slice(0, mineState.mines).forEach(([r, c]) => {
    mineState.board[r][c] = -1;
  });

  for (let r = 0; r < mineState.rows; r++) {
    for (let c = 0; c < mineState.cols; c++) {
      if (mineState.board[r][c] === -1) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (mineState.board[r + dr]?.[c + dc] === -1) count++;
        }
      }
      mineState.board[r][c] = count;
    }
  }
}

function revealMineCell(r, c) {
  if (!inMineBounds(r, c) || mineState.revealed[r][c] || mineState.flagged[r][c]) return;
  mineState.revealed[r][c] = true;
  if (mineState.board[r][c] === 0) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr || dc) revealMineCell(r + dr, c + dc);
      }
    }
  }
}

function loseMines() {
  mineState.over = true;
  mineState.revealed = mineState.revealed.map((row, rr) =>
    row.map((value, cc) => value || mineState.board[rr][cc] === -1)
  );
  mineMessage.textContent = "Game over. Try another board.";
  mineMessage.classList.add("game-over");
}

function chordMineCell(r, c) {
  const value = mineState.board[r][c];
  if (!mineState.revealed[r][c] || value <= 0) return;

  const neighbors = getMineNeighbors(r, c);
  const flags = neighbors.filter(([nr, nc]) => mineState.flagged[nr][nc]).length;
  if (flags !== value) return;

  const toReveal = neighbors.filter(([nr, nc]) =>
    !mineState.flagged[nr][nc] && !mineState.revealed[nr][nc]
  );
  if (toReveal.some(([nr, nc]) => mineState.board[nr][nc] === -1)) {
    loseMines();
    return;
  }

  toReveal.forEach(([nr, nc]) => revealMineCell(nr, nc));
  checkMineWin();
}

function handleMineReveal(r, c) {
  if (mineState.over || mineState.won || mineState.flagged[r][c]) return;
  if (!mineState.started) {
    buildMineBoard(r, c);
    mineState.started = true;
    mineState.startedAt = performance.now();
  }
  if (mineState.revealed[r][c]) {
    chordMineCell(r, c);
    renderMines();
    return;
  }
  if (mineState.board[r][c] === -1) {
    loseMines();
  } else {
    revealMineCell(r, c);
    checkMineWin();
  }
  renderMines();
}

function toggleMineFlag(r, c) {
  if (mineState.over || mineState.won || mineState.revealed[r][c]) return;
  mineState.flagged[r][c] = !mineState.flagged[r][c];
  renderMines();
}

function checkMineWin() {
  const hiddenSafe = mineState.board.some((row, r) =>
    row.some((value, c) => value !== -1 && !mineState.revealed[r][c])
  );
  if (!hiddenSafe) {
    mineState.won = true;
    const seconds = mineState.startedAt ? (performance.now() - mineState.startedAt) / 1000 : 0;
    mineMessage.textContent = `You win! ${seconds.toFixed(3)}s`;
    mineMessage.classList.remove("game-over");
    if (!mineState.savedWin) {
      mineState.savedWin = true;
      saveMinesweeperBestTime(mineState.level, seconds).then((result) => {
        if (result.guest) mineMessage.textContent = "Guest score not saved. Log in to save scores.";
        else if (result.saved) mineMessage.textContent = `You win! ${seconds.toFixed(3)}s saved.`;
      });
    }
  }
}

function renderMines() {
  mineBoardEl.style.gridTemplateColumns = `repeat(${mineState.cols}, 34px)`;
  mineBoardEl.innerHTML = "";
  mineLevelLabel.textContent = mineState.level;
  mineCounter.textContent = `Mines: ${mineState.mines}`;
  flagCounter.textContent = `Flags: ${mineState.flagged.flat().filter(Boolean).length}`;
  if (!mineState.over) mineMessage.classList.remove("game-over");

  for (let r = 0; r < mineState.rows; r++) {
    for (let c = 0; c < mineState.cols; c++) {
      const cell = document.createElement("button");
      const value = mineState.board[r][c];
      cell.className = "mine-cell";
      cell.type = "button";
      cell.dataset.row = r;
      cell.dataset.col = c;
      if (mineState.revealed[r][c]) {
        cell.classList.add("revealed");
        if (value === -1) {
          cell.classList.add("mine");
          cell.textContent = "*";
        } else if (value > 0) {
          cell.classList.add(`n${value}`);
          cell.textContent = value;
        }
      } else if (mineState.flagged[r][c]) {
        cell.classList.add("flagged");
        cell.textContent = "F";
      }
      cell.addEventListener("click", () => handleMineReveal(r, c));
      cell.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        toggleMineFlag(r, c);
      });
      mineBoardEl.append(cell);
    }
  }
}

function inMineBounds(r, c) {
  return r >= 0 && r < mineState.rows && c >= 0 && c < mineState.cols;
}

function getMineNeighbors(r, c) {
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (inMineBounds(nr, nc)) neighbors.push([nr, nc]);
    }
  }
  return neighbors;
}

const shapes = [
  [[0, 0]],
  [[0, 0], [1, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
  [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
  [[0, 0], [0, 1], [1, 1]],
  [[1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [0, 1]],
  [[0, 0], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]],
  [[1, 0], [1, 1], [1, 2], [0, 2]],
  [[0, 0], [1, 0], [2, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 0], [1, 0], [2, 0], [1, 1]],
  [[1, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 1]],
  [[1, 0], [1, 1], [1, 2], [0, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1]],
  [[1, 0], [2, 0], [0, 1], [1, 1]],
];

const colors = ["#f45f67", "#4d9cff", "#4fce86", "#f4ce46", "#a66cf5", "#ff9641"];
const blockState = {
  grid: [],
  score: 0,
  best: Number(localStorage.getItem("blockBest") || 0),
  lines: 0,
  level: 0,
  combo: 0,
  setHadClear: false,
  pieces: [],
  dragging: null,
  animating: false,
  over: false,
};

const blockBoard = document.querySelector("#block-board");
const pieceRack = document.querySelector("#piece-rack");
const blockMessage = document.querySelector("#block-message");

document.querySelector("#block-reset").addEventListener("click", resetBlocks);

function resetBlocks() {
  Object.assign(blockState, {
    grid: Array.from({ length: 8 }, () => Array(8).fill(null)),
    score: 0,
    lines: 0,
    level: 0,
    combo: 0,
    setHadClear: false,
    pieces: [],
    dragging: null,
    animating: false,
    scoreSaved: false,
    over: false,
  });
  blockMessage.textContent = "Drag a piece onto the board.";
  blockMessage.classList.remove("game-over");
  generatePieces();
  renderBlocks();
}

function generatePieces() {
  blockState.pieces = Array.from({ length: 3 }, (_, index) => ({
    id: `piece-${pieceIdCounter++}`,
    shape: randomItem(shapes),
    color: randomItem(colors),
    used: false,
    index,
  }));
}

function canPlace(piece, row, col) {
  return piece.shape.every(([x, y]) => {
    const r = row + y;
    const c = col + x;
    return r >= 0 && r < 8 && c >= 0 && c < 8 && !blockState.grid[r][c];
  });
}

async function placePiece(piece, row, col) {
  piece.shape.forEach(([x, y]) => {
    blockState.grid[row + y][col + x] = piece.color;
  });
  piece.used = true;
  blockState.score += piece.shape.length * (blockState.level + 1);
  renderBlocks();
  await clearLines();

  if (blockState.pieces.every((item) => item.used)) {
    if (!blockState.setHadClear) blockState.combo = 0;
    blockState.setHadClear = false;
    generatePieces();
  }

  if (!anyMovesLeft()) {
    blockState.over = true;
    blockState.best = Math.max(blockState.best, blockState.score);
    localStorage.setItem("blockBest", blockState.best);
    blockMessage.textContent = "Game over. Restart to play again.";
    blockMessage.classList.add("game-over");
    if (!blockState.scoreSaved) {
      blockState.scoreSaved = true;
      saveBlockBlastHighScore(blockState.score).then((result) => {
        if (result.guest) blockMessage.textContent = "Guest score not saved. Log in to save scores.";
        else if (result.saved) blockMessage.textContent = "Game over. High score saved.";
      });
    }
  }
}

async function clearLines() {
  const rows = [];
  const cols = [];
  for (let r = 0; r < 8; r++) {
    if (blockState.grid[r].every(Boolean)) rows.push(r);
  }
  for (let c = 0; c < 8; c++) {
    if (blockState.grid.every((row) => row[c])) cols.push(c);
  }

  const total = rows.length + cols.length;
  if (!total) return;

  blockState.setHadClear = true;
  const clearCells = new Set();
  rows.forEach((r) => Array.from({ length: 8 }, (_, c) => clearCells.add(`${r},${c}`)));
  cols.forEach((c) => Array.from({ length: 8 }, (_, r) => clearCells.add(`${r},${c}`)));
  await animateLineClear(rows, cols);

  clearCells.forEach((key) => {
    const [r, c] = key.split(",").map(Number);
    blockState.grid[r][c] = null;
  });

  const base = 100 * total * (total + 1) / 2;
  const levelMultiplier = blockState.level + 1;
  const comboMultiplier = 1 + blockState.combo * 0.25;
  const perfect = blockState.grid.every((row) => row.every((cell) => !cell));
  const bonus = perfect ? 5000 * levelMultiplier : 0;
  const gained = Math.floor(base * levelMultiplier * comboMultiplier + bonus);

  blockState.score += gained;
  const comboText = blockState.combo > 0 ? ` Combo ${blockState.combo}` : "";
  blockState.combo += 1;
  blockState.lines += total;
  blockState.level = Math.floor(blockState.lines / 10);
  blockMessage.textContent = `${clearName(total)}${comboText}${perfect ? " Perfect Clear" : ""} +${gained}`;
}

async function animateLineClear(rows, cols) {
  blockState.animating = true;
  const lineLayers = [];

  rows.forEach((r) => {
    lineLayers.push(buildCenterOutLayers(Array.from({ length: 8 }, (_, c) => [r, c])));
  });
  cols.forEach((c) => {
    lineLayers.push(buildCenterOutLayers(Array.from({ length: 8 }, (_, r) => [r, c])));
  });

  await delay(80);
  const disappearing = new Set();
  const maxLayers = Math.max(...lineLayers.map((layers) => layers.length));

  for (let layerIndex = 0; layerIndex < maxLayers; layerIndex++) {
    lineLayers.forEach((layers) => {
      layers[layerIndex]?.forEach(([r, c]) => disappearing.add(`${r},${c}`));
    });
    renderBlocks(null, disappearing);
    await delay(75);
  }

  await delay(70);
  blockState.animating = false;
}

function buildCenterOutLayers(line) {
  const layers = [];
  let left = Math.floor(line.length / 2) - 1;
  let right = Math.floor(line.length / 2);
  while (left >= 0 || right < line.length) {
    const layer = [];
    if (left >= 0) layer.push(line[left]);
    if (right < line.length) layer.push(line[right]);
    layers.push(layer);
    left -= 1;
    right += 1;
  }
  return layers;
}

function anyMovesLeft() {
  return blockState.pieces.some((piece) => !piece.used && pieceFitsSomewhere(piece));
}

function pieceFitsSomewhere(piece) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (canPlace(piece, r, c)) return true;
    }
  }
  return false;
}

function clearName(lines) {
  return {
    1: "Single",
    2: "Double",
    3: "Triple",
    4: "Tetris",
    5: "Mega Clear",
    6: "Ultra Clear",
    7: "Monster Clear",
    8: "Insane Clear",
    9: "Legend Clear",
    10: "God Clear",
    11: "Impossible Clear",
    12: "Max Clear",
    13: "Max Clear",
    14: "Max Clear",
    15: "Max Clear",
    16: "Board Clear",
  }[lines] || "Huge Clear";
}

function renderBlocks(ghost = null, disappearing = new Set()) {
  document.querySelector("#block-score").textContent = `Score: ${blockState.score}`;
  document.querySelector("#block-best").textContent = `Best: ${blockState.best}`;
  document.querySelector("#block-lines").textContent = `Lines: ${blockState.lines}`;
  document.querySelector("#block-level").textContent = `Level: ${blockState.level}`;

  blockBoard.innerHTML = "";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = document.createElement("div");
      cell.className = "block-cell";
      if (disappearing.has(`${r},${c}`)) cell.classList.add("clearing");
      else if (blockState.grid[r][c]) cell.style.backgroundColor = blockState.grid[r][c];
      if (ghost?.some(([gr, gc]) => gr === r && gc === c)) cell.classList.add("ghost");
      blockBoard.append(cell);
    }
  }

  pieceRack.innerHTML = "";
  blockState.pieces.forEach((piece) => {
    const slot = document.createElement("div");
    slot.className = "piece-slot";
    slot.append(createPieceElement(piece));
    pieceRack.append(slot);
  });
}

function createPieceElement(piece) {
  const width = Math.max(...piece.shape.map(([x]) => x)) + 1;
  const height = Math.max(...piece.shape.map(([, y]) => y)) + 1;
  const el = document.createElement("button");
  el.type = "button";
  el.className = `piece${piece.used ? " used" : ""}`;
  el.style.gridTemplateColumns = `repeat(${width}, var(--block-size))`;
  el.style.gridTemplateRows = `repeat(${height}, var(--block-size))`;
  el.style.border = "0";
  el.style.background = "transparent";
  el.style.padding = "0";
  el.dataset.id = piece.id;
  el.setAttribute("aria-label", "Block piece");

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const block = document.createElement("span");
      if (piece.shape.some(([bx, by]) => bx === x && by === y)) {
        block.className = "mini-block";
        block.style.backgroundColor = piece.color;
      }
      el.append(block);
    }
  }

  el.addEventListener("pointerdown", (event) => startDrag(event, piece));
  return el;
}

function startDrag(event, piece) {
  if (piece.used || blockState.over || blockState.animating) return;
  event.preventDefault();
  const source = event.currentTarget;
  const clone = source.cloneNode(true);
  clone.classList.add("drag-piece");
  clone.style.left = `${event.clientX - source.offsetWidth / 2}px`;
  clone.style.top = `${event.clientY - source.offsetHeight / 2}px`;
  document.body.append(clone);
  blockState.dragging = { piece, clone };

  window.addEventListener("pointermove", moveDrag);
  window.addEventListener("pointerup", endDrag, { once: true });
}

function moveDrag(event) {
  const drag = blockState.dragging;
  if (!drag) return;
  drag.clone.style.left = `${event.clientX - drag.clone.offsetWidth / 2}px`;
  drag.clone.style.top = `${event.clientY - drag.clone.offsetHeight / 2}px`;
  const target = getNearestValidDrop(event.clientX, event.clientY, drag.piece);
  const ghost = target
    ? drag.piece.shape.map(([x, y]) => [target.row + y, target.col + x])
    : null;
  renderBlocks(ghost);
}

async function endDrag(event) {
  window.removeEventListener("pointermove", moveDrag);
  const drag = blockState.dragging;
  if (!drag) return;
  const target = getNearestValidDrop(event.clientX, event.clientY, drag.piece);
  drag.clone.remove();
  blockState.dragging = null;
  if (target) {
    await placePiece(drag.piece, target.row, target.col);
  }
  renderBlocks();
}

function getNearestValidDrop(clientX, clientY, piece) {
  const cells = blockBoard.querySelectorAll(".block-cell");
  if (cells.length < 9) return null;
  const first = cells[0].getBoundingClientRect();
  const second = cells[1].getBoundingClientRect();
  const below = cells[8].getBoundingClientRect();
  const pitchX = second.left - first.left;
  const pitchY = below.top - first.top;
  const boardRect = blockBoard.getBoundingClientRect();
  const marginX = pitchX * 1.5;
  const marginY = pitchY * 1.5;
  if (
    clientX < boardRect.left - marginX ||
    clientX > boardRect.right + marginX ||
    clientY < boardRect.top - marginY ||
    clientY > boardRect.bottom + marginY
  ) {
    return null;
  }

  const width = Math.max(...piece.shape.map(([x]) => x)) + 1;
  const height = Math.max(...piece.shape.map(([, y]) => y)) + 1;
  const cellCenterX = first.left + first.width / 2;
  const cellCenterY = first.top + first.height / 2;
  const pieceCenterOffsetX = ((width - 1) * pitchX) / 2;
  const pieceCenterOffsetY = ((height - 1) * pitchY) / 2;
  let best = null;
  let bestDistance = Infinity;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (!canPlace(piece, row, col)) continue;
      const candidateCenterX = cellCenterX + col * pitchX + pieceCenterOffsetX;
      const candidateCenterY = cellCenterY + row * pitchY + pieceCenterOffsetY;
      const distance = (candidateCenterX - clientX) ** 2 + (candidateCenterY - clientY) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = { row, col };
      }
    }
  }

  return best;
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const heldKeys = new Set();

window.addEventListener("keydown", (event) => {
  if (lockScreen.classList.contains("active")) return;
  if (["ArrowLeft", "ArrowRight", "ArrowDown", "z", "Z", "x", "X", "Enter"].includes(event.key)) {
    event.preventDefault();
  }
  heldKeys.add(event.key);
  handleTetrisKeyDown(event);
});

window.addEventListener("keyup", (event) => {
  heldKeys.delete(event.key);
  handleTetrisKeyUp(event);
});

const tetrisCanvas = document.querySelector("#tetris-canvas");
const tetrisCtx = tetrisCanvas.getContext("2d");
const tetrisScoreEl = document.querySelector("#tetris-score");
const tetrisLinesEl = document.querySelector("#tetris-lines");
const tetrisLevelEl = document.querySelector("#tetris-level");
const tetrisMessage = document.querySelector("#tetris-message");
const tetrisStartLevelEl = document.querySelector("#tetris-start-level");
const tetrisColors = {
  I: "#42d9f5",
  O: "#f4ce46",
  T: "#a66cf5",
  S: "#4fce86",
  Z: "#f45f67",
  J: "#4d9cff",
  L: "#ff9641",
};
const tetrisRotations = {
  I: [
    [[0, 1], [1, 1], [2, 1], [3, 1]],
    [[2, 0], [2, 1], [2, 2], [2, 3]],
  ],
  O: [
    [[1, 0], [2, 0], [1, 1], [2, 1]],
  ],
  T: [
    [[1, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [1, 2]],
    [[1, 0], [0, 1], [1, 1], [1, 2]],
  ],
  J: [
    [[0, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [2, 2]],
    [[1, 0], [1, 1], [0, 2], [1, 2]],
  ],
  L: [
    [[2, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [1, 2], [2, 2]],
    [[0, 1], [1, 1], [2, 1], [0, 2]],
    [[0, 0], [1, 0], [1, 1], [1, 2]],
  ],
  S: [
    [[1, 0], [2, 0], [0, 1], [1, 1]],
    [[1, 0], [1, 1], [2, 1], [2, 2]],
    [[1, 1], [2, 1], [0, 2], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2]],
  ],
  Z: [
    [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[2, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [1, 2], [2, 2]],
    [[1, 0], [0, 1], [1, 1], [0, 2]],
  ],
};
const tetrisState = {};

document.querySelector("#tetris-reset").addEventListener("click", resetTetris);
tetrisStartLevelEl.addEventListener("change", resetTetris);

function resetTetris() {
  const startLevel = Number(tetrisStartLevelEl.value);
  Object.assign(tetrisState, {
    grid: Array.from({ length: 20 }, () => Array(10).fill(null)),
    score: 0,
    lines: 0,
    startLevel,
    level: startLevel,
    dropTimer: 0,
    softDropTimer: 0,
    globalFrame: 0,
    areDelay: 0,
    startGraceFrames: 180,
    clearing: null,
    gameOver: false,
    scoreSaved: false,
    paused: false,
    bag: [],
    current: null,
    next: null,
    das: {
      direction: 0,
      delay: 0,
      repeat: 0,
    },
  });
  tetrisState.next = makeTetrisPiece();
  spawnTetrisPiece();
  tetrisMessage.textContent = "Ready...";
  drawTetris();
}

function makeTetrisPiece() {
  if (!tetrisState.bag.length) {
    tetrisState.bag = shuffle(Object.keys(tetrisRotations));
  }
  const type = tetrisState.bag.pop();
  return { type, rotation: 0, cells: getTetrisRotation(type, 0), x: 3, y: 0 };
}

function spawnTetrisPiece() {
  if (tetrisState.clearing || tetrisState.areDelay > 0) return;
  tetrisState.current = tetrisState.next || makeTetrisPiece();
  tetrisState.current.x = 3;
  tetrisState.current.y = 0;
  tetrisState.next = makeTetrisPiece();
  syncHeldTetrisDAS();
  updateTetrisDAS();
  if (!canMoveTetris(tetrisState.current, 0, 0)) {
    tetrisState.gameOver = true;
    tetrisMessage.textContent = "Game over. Restart to play again.";
    if (!tetrisState.scoreSaved) {
      tetrisState.scoreSaved = true;
      saveTetrisHighScore(tetrisState.score).then((result) => {
        if (result.guest) tetrisMessage.textContent = "Guest score not saved. Log in to save scores.";
        else if (result.saved) tetrisMessage.textContent = "Game over. High score saved.";
      });
    }
  }
}

function handleTetrisKeyDown(event) {
  if (activeGame !== "tetris" || lockScreen.classList.contains("active")) return;
  if (event.key === "r" || event.key === "R") {
    resetTetris();
    return;
  }
  if (event.key === "Enter") {
    toggleTetrisPause();
    return;
  }
  if (tetrisState.gameOver || tetrisState.paused) return;
  if (event.key === "ArrowLeft") startTetrisDAS(-1, !tetrisState.clearing && tetrisState.areDelay <= 0 && !event.repeat);
  if (event.key === "ArrowRight") startTetrisDAS(1, !tetrisState.clearing && tetrisState.areDelay <= 0 && !event.repeat);
  if (tetrisState.clearing || tetrisState.areDelay > 0) return;
  if ((event.key === "z" || event.key === "Z") && !event.repeat) rotateTetris(-1);
  if ((event.key === "x" || event.key === "X") && !event.repeat) rotateTetris(1);
}

function handleTetrisKeyUp(event) {
  if (activeGame !== "tetris") return;
  if ((event.key === "ArrowLeft" && tetrisState.das.direction === -1) || (event.key === "ArrowRight" && tetrisState.das.direction === 1)) {
    const otherHeld = heldKeys.has("ArrowLeft") ? -1 : heldKeys.has("ArrowRight") ? 1 : 0;
    tetrisState.das.direction = otherHeld;
    tetrisState.das.delay = otherHeld ? 0 : 16;
    tetrisState.das.repeat = 0;
  }
}

function toggleTetrisPause() {
  if (tetrisState.gameOver) return;
  tetrisState.paused = !tetrisState.paused;
  tetrisMessage.textContent = tetrisState.paused ? "Paused" : "";
}

function startTetrisDAS(direction, moveNow = true) {
  if (tetrisState.das.direction !== direction) {
    if (moveNow) tetrisMove(direction, 0);
    tetrisState.das.direction = direction;
    tetrisState.das.delay = 16;
    tetrisState.das.repeat = 0;
  }
}

function syncHeldTetrisDAS() {
  const heldDirection = heldKeys.has("ArrowLeft") ? -1 : heldKeys.has("ArrowRight") ? 1 : 0;
  if (!heldDirection) return;
  if (tetrisState.das.direction !== heldDirection) {
    tetrisState.das.direction = heldDirection;
    tetrisState.das.delay = 0;
    tetrisState.das.repeat = 0;
  } else {
    tetrisState.das.delay = Math.min(tetrisState.das.delay, 0);
    tetrisState.das.repeat = Math.min(tetrisState.das.repeat, 0);
  }
}

function updateTetrisDAS() {
  const direction = tetrisState.das.direction;
  if (!direction) return;
  const activeHeld = direction === -1 ? heldKeys.has("ArrowLeft") : heldKeys.has("ArrowRight");
  if (!activeHeld) return;
  tetrisState.das.delay -= 1;
  if (tetrisState.das.delay > 0) return;
  tetrisState.das.repeat -= 1;
  if (tetrisState.das.repeat <= 0) {
    tetrisMove(direction, 0);
    tetrisState.das.repeat = 6;
  }
}

function tetrisGravityFrames() {
  const table = [48, 43, 38, 33, 28, 23, 18, 13, 8, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1];
  return table[Math.min(tetrisState.level, table.length - 1)];
}

function tetrisSoftDropFrames() {
  return 2;
}

function tetrisMove(dx, dy) {
  const piece = tetrisState.current;
  if (!piece) return false;
  if (canMoveTetris(piece, dx, dy)) {
    piece.x += dx;
    piece.y += dy;
    return true;
  }
  return false;
}

function softDropTetris() {
  if (tetrisMove(0, 1)) tetrisState.score += 1;
  else lockTetrisPiece();
}

function rotateTetris(direction) {
  const piece = tetrisState.current;
  if (!piece || piece.type === "O") return;
  const states = tetrisRotations[piece.type].length;
  const rotation = (piece.rotation + direction + states) % states;
  const cells = getTetrisRotation(piece.type, rotation);
  const test = { ...piece, rotation, cells };
  if (canMoveTetris(test, 0, 0)) {
    piece.rotation = rotation;
    piece.cells = cells;
  }
}

function getTetrisRotation(type, rotation) {
  return tetrisRotations[type][rotation % tetrisRotations[type].length].map(([x, y]) => [x, y]);
}

function canMoveTetris(piece, dx, dy) {
  return piece.cells.every(([x, y]) => {
    const col = piece.x + x + dx;
    const row = piece.y + y + dy;
    return col >= 0 && col < 10 && row < 20 && (row < 0 || !tetrisState.grid[row][col]);
  });
}

function lockTetrisPiece() {
  if (tetrisState.clearing) return;
  const piece = tetrisState.current;
  const bottomRow = Math.max(...piece.cells.map(([x, y]) => piece.y + y));
  piece.cells.forEach(([x, y]) => {
    const row = piece.y + y;
    const col = piece.x + x;
    if (row >= 0) tetrisState.grid[row][col] = piece.type;
  });
  const rows = getTetrisFullRows();
  if (rows.length) startTetrisLineClear(rows);
  else startTetrisARE(bottomRow);
}

function getTetrisFullRows() {
  const rows = [];
  for (let r = 0; r < 20; r++) {
    if (tetrisState.grid[r].every(Boolean)) rows.push(r);
  }
  return rows;
}

function startTetrisLineClear(rows) {
  const pieceBottom = getTetrisStackBottomRow();
  tetrisState.current = null;
  tetrisState.clearing = {
    rows,
    frame: 0,
    step: -1,
    areDelay: getTetrisAREFrames(pieceBottom),
    delayFrames: 17 + ((4 - (tetrisState.globalFrame % 4)) % 4),
    removed: new Set(),
  };
  tetrisMessage.textContent = rows.length === 4 ? "Tetris!" : "";
}

function updateTetrisLineClear() {
  const clear = tetrisState.clearing;
  if (!clear) return;
  clear.frame += 1;
  if (clear.frame <= clear.delayFrames) return;

  if (tetrisState.globalFrame % 4 === 0 && clear.step < 4) {
    clear.step += 1;
    const pairs = [[4, 5], [3, 6], [2, 7], [1, 8], [0, 9]];
    clear.rows.forEach((row) => {
      pairs[clear.step].forEach((col) => clear.removed.add(`${row},${col}`));
    });
  }
  if (clear.step < 4) return;

  const removeRows = new Set(clear.rows);
  const kept = tetrisState.grid.filter((row, index) => !removeRows.has(index));
  const cleared = clear.rows.length;
  while (kept.length < 20) kept.unshift(Array(10).fill(null));
  tetrisState.grid = kept;
  const scores = [0, 40, 100, 300, 1200];
  tetrisState.score += scores[cleared] * (tetrisState.level + 1);
  tetrisState.lines += cleared;
  updateTetrisLevel();
  tetrisState.clearing = null;
  tetrisState.areDelay = clear.areDelay;
}

function startTetrisARE(bottomRow) {
  tetrisState.current = null;
  tetrisState.areDelay = getTetrisAREFrames(bottomRow);
}

function getTetrisAREFrames(bottomRow) {
  const rowsAboveBottom = Math.max(0, 18 - bottomRow);
  return clamp(10 + 2 * Math.ceil(rowsAboveBottom / 4), 10, 18);
}

function getTetrisStackBottomRow() {
  for (let r = 19; r >= 0; r--) {
    if (tetrisState.grid[r].some(Boolean)) return r;
  }
  return 19;
}

function updateTetrisLevel() {
  const transition = getTetrisTransitionLines(tetrisState.startLevel);
  if (tetrisState.lines < transition) {
    tetrisState.level = tetrisState.startLevel;
  } else {
    tetrisState.level = tetrisState.startLevel + 1 + Math.floor((tetrisState.lines - transition) / 10);
  }
}

function getTetrisTransitionLines(startLevel) {
  if (startLevel <= 8) return (startLevel + 1) * 10;
  return Math.max(100, startLevel * 10 - 50);
}

function updateTetris() {
  if (activeGame !== "tetris" || tetrisState.gameOver || tetrisState.paused) return;
  tetrisState.globalFrame += 1;
  if (tetrisState.clearing) {
    updateTetrisLineClear();
    return;
  }
  if (tetrisState.areDelay > 0) {
    tetrisState.areDelay -= 1;
    if (tetrisState.areDelay <= 0) spawnTetrisPiece();
    return;
  }
  if (tetrisState.startGraceFrames > 0) {
    updateTetrisDAS();
    tetrisState.startGraceFrames -= 1;
    tetrisMessage.textContent = `Ready ${Math.ceil(tetrisState.startGraceFrames / 60)}`;
    return;
  }
  if (tetrisMessage.textContent.startsWith("Ready")) tetrisMessage.textContent = "";
  updateTetrisDAS();
  if (heldKeys.has("ArrowDown")) {
    tetrisState.softDropTimer += 1;
    if (tetrisState.softDropTimer >= tetrisSoftDropFrames()) {
      softDropTetris();
      tetrisState.softDropTimer = 0;
      tetrisState.dropTimer = 0;
      return;
    }
  } else {
    tetrisState.softDropTimer = 0;
  }
  tetrisState.dropTimer += 1;
  if (tetrisState.dropTimer >= tetrisGravityFrames()) {
    if (!tetrisMove(0, 1)) lockTetrisPiece();
    tetrisState.dropTimer = 0;
  }
}

function drawTetris() {
  const cell = 28;
  tetrisCtx.clearRect(0, 0, tetrisCanvas.width, tetrisCanvas.height);
  tetrisCtx.fillStyle = "#090b10";
  tetrisCtx.fillRect(0, 0, tetrisCanvas.width, tetrisCanvas.height);
  if (isTetrisBoardFlashOn()) {
    tetrisCtx.fillStyle = "rgba(246, 242, 232, 0.22)";
    tetrisCtx.fillRect(70, 40, 10 * cell, 20 * cell);
  }
  tetrisCtx.strokeStyle = "#3d4656";
  tetrisCtx.strokeRect(70, 40, 10 * cell, 20 * cell);

  for (let r = 0; r < 20; r++) {
    for (let c = 0; c < 10; c++) {
      const color = getTetrisDrawColor(r, c);
      if (color) drawTetrisBlock(70 + c * cell, 40 + r * cell, cell, color);
    }
  }

  const piece = tetrisState.current;
  if (piece) {
    piece.cells.forEach(([x, y]) => {
      drawTetrisBlock(70 + (piece.x + x) * cell, 40 + (piece.y + y) * cell, cell, tetrisColors[piece.type]);
    });
  }

  tetrisCtx.fillStyle = "#f6f2e8";
  tetrisCtx.font = "22px Arial";
  tetrisCtx.fillText("NEXT", 375, 70);
  tetrisState.next?.cells.forEach(([x, y]) => {
    drawTetrisBlock(365 + x * 24, 95 + y * 24, 24, tetrisColors[tetrisState.next.type]);
  });
  if (tetrisState.gameOver) drawCanvasBanner(tetrisCtx, tetrisCanvas, "GAME OVER");

  tetrisScoreEl.textContent = `Score: ${tetrisState.score}`;
  tetrisLinesEl.textContent = `Lines: ${tetrisState.lines}`;
  tetrisLevelEl.textContent = `Level: ${tetrisState.level}`;
}

function drawTetrisBlock(x, y, size, color) {
  tetrisCtx.fillStyle = color;
  tetrisCtx.fillRect(x + 1, y + 1, size - 2, size - 2);
  tetrisCtx.strokeStyle = "rgba(255,255,255,0.55)";
  tetrisCtx.strokeRect(x + 4, y + 4, size - 8, size - 8);
}

function getTetrisDrawColor(r, c) {
  const value = tetrisState.grid?.[r]?.[c];
  if (!value) return null;
  const clear = tetrisState.clearing;
  if (!clear || !clear.rows.includes(r)) return tetrisColors[value];
  if (clear.removed.has(`${r},${c}`)) return null;
  return tetrisColors[value];
}

function isTetrisBoardFlashOn() {
  const clear = tetrisState.clearing;
  if (!clear || clear.rows.length !== 4 || clear.frame > clear.delayFrames + 20) return false;
  return Math.floor(Math.max(0, clear.frame - 1) / 5) % 2 === 0;
}

const pongCanvas = document.querySelector("#pong-canvas");
const pongCtx = pongCanvas.getContext("2d");
const pongMessage = document.querySelector("#pong-message");
const pongScoreEl = document.querySelector("#pong-score");
const pongAiScoreEl = document.querySelector("#pong-ai-score");
const pongDifficultyEl = document.querySelector("#pong-difficulty");
const pongState = {};
const pongAiSpeeds = { Easy: 3.2, Medium: 5, Hard: 7, Impossible: 11 };

document.querySelector("#pong-reset").addEventListener("click", resetPong);
pongDifficultyEl.addEventListener("change", resetPong);
pongCanvas.addEventListener("pointermove", (event) => {
  const rect = pongCanvas.getBoundingClientRect();
  const scale = pongCanvas.height / rect.height;
  pongState.playerY = clamp((event.clientY - rect.top) * scale - 45, 0, pongCanvas.height - 90);
});

function resetPong() {
  Object.assign(pongState, {
    playerY: 185,
    aiY: 185,
    playerScore: 0,
    aiScore: 0,
    ball: { x: 380, y: 230, vx: 5, vy: 2.5, speed: 5.6 },
    over: false,
  });
  pongMessage.textContent = "W/S or arrow keys move. First to 3 wins.";
  drawPong();
}

function servePong(direction = Math.random() < 0.5 ? -1 : 1) {
  pongState.ball = {
    x: pongCanvas.width / 2,
    y: pongCanvas.height / 2,
    vx: direction * 5,
    vy: (Math.random() * 4 - 2) || 2,
    speed: 5.6,
  };
}

function updatePong() {
  if (activeGame !== "pong" || pongState.over) return;
  const paddleH = 90;

  const aiCenter = pongState.aiY + paddleH / 2;
  const chase = Math.sign(pongState.ball.y - aiCenter) * pongAiSpeeds[pongDifficultyEl.value];
  pongState.aiY = clamp(pongState.aiY + chase, 0, pongCanvas.height - paddleH);

  const ball = pongState.ball;
  ball.x += ball.vx;
  ball.y += ball.vy;
  if (ball.y < 8 || ball.y > pongCanvas.height - 8) ball.vy *= -1;

  if (ball.x < 34 && ball.x > 16 && ball.y > pongState.playerY && ball.y < pongState.playerY + paddleH && ball.vx < 0) hitPongPaddle(pongState.playerY, 1);
  if (ball.x > pongCanvas.width - 34 && ball.x < pongCanvas.width - 16 && ball.y > pongState.aiY && ball.y < pongState.aiY + paddleH && ball.vx > 0) hitPongPaddle(pongState.aiY, -1);

  if (ball.x < -20) scorePong("ai");
  if (ball.x > pongCanvas.width + 20) scorePong("player");
}

function hitPongPaddle(paddleY, direction) {
  const paddleCenter = paddleY + 45;
  const offset = (pongState.ball.y - paddleCenter) / 45;
  pongState.ball.speed *= 1.1;
  pongState.ball.vx = direction * pongState.ball.speed;
  pongState.ball.vy = offset * pongState.ball.speed * 0.85;
}

function scorePong(side) {
  if (side === "player") pongState.playerScore += 1;
  else pongState.aiScore += 1;
  if (pongState.playerScore >= 3 || pongState.aiScore >= 3) {
    pongState.over = true;
    pongMessage.textContent = pongState.playerScore >= 3 ? "You win!" : "AI wins.";
    if (pongState.playerScore >= 3) {
      incrementPongWins(pongDifficultyEl.value).then((result) => {
        if (result.guest) pongMessage.textContent = "Guest score not saved. Log in to save scores.";
        else if (result.saved) pongMessage.textContent = "You win! Win saved.";
      });
    }
    return;
  }
  servePong(side === "player" ? -1 : 1);
}

function drawPong() {
  pongCtx.clearRect(0, 0, pongCanvas.width, pongCanvas.height);
  pongCtx.fillStyle = "#090b10";
  pongCtx.fillRect(0, 0, pongCanvas.width, pongCanvas.height);
  pongCtx.strokeStyle = "#3d4656";
  pongCtx.setLineDash([10, 12]);
  pongCtx.beginPath();
  pongCtx.moveTo(pongCanvas.width / 2, 0);
  pongCtx.lineTo(pongCanvas.width / 2, pongCanvas.height);
  pongCtx.stroke();
  pongCtx.setLineDash([]);
  pongCtx.fillStyle = "#f6f2e8";
  pongCtx.fillRect(18, pongState.playerY, 14, 90);
  pongCtx.fillRect(pongCanvas.width - 32, pongState.aiY, 14, 90);
  pongCtx.beginPath();
  pongCtx.arc(pongState.ball.x, pongState.ball.y, 8, 0, Math.PI * 2);
  pongCtx.fill();
  if (pongState.over) drawCanvasBanner(pongCtx, pongCanvas, pongMessage.textContent);
  pongScoreEl.textContent = `You: ${pongState.playerScore}`;
  pongAiScoreEl.textContent = `AI: ${pongState.aiScore}`;
}

const nvdaCanvas = document.querySelector("#nvda-canvas");
const nvdaCtx = nvdaCanvas.getContext("2d");
const nvdaMessage = document.querySelector("#nvda-message");
const nvdaPriceEl = document.querySelector("#nvda-price");
const nvdaRangeEl = document.querySelector("#nvda-range");
const nvdaState = { candles: [], intraday: [], range: "1d", source: "local" };

document.querySelector("#nvda-refresh").addEventListener("click", loadNvdaCandles);
document.querySelectorAll("[data-nvda-range]").forEach((button) => {
  button.addEventListener("click", () => {
    nvdaState.range = button.dataset.nvdaRange;
    document.querySelectorAll("[data-nvda-range]").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.nvdaRange === nvdaState.range);
    });
    drawNvdaChart();
  });
});

async function loadNvdaCandles() {
  nvdaState.candles = makeFallbackNvdaCandles();
  nvdaState.intraday = makeNvdaIntradayCandles();
  nvdaState.source = "local";
  nvdaMessage.textContent = "NVDA daily candlestick chart loaded.";
  drawNvdaChart();
}

function makeNvdaIntradayCandles() {
  const candles = [];
  const baseDate = new Date("2026-05-07T09:30:00");
  let close = 208.34;
  for (let i = 0; i < 26; i++) {
    const date = new Date(baseDate);
    date.setMinutes(baseDate.getMinutes() + i * 15);
    const open = close;
    const wave = Math.sin(i / 3) * 0.8 + i * 0.18;
    close = 208.34 + wave + Math.cos(i * 1.9) * 0.55;
    const high = Math.max(open, close) + 0.35 + Math.abs(Math.sin(i)) * 0.7;
    const low = Math.min(open, close) - 0.35 - Math.abs(Math.cos(i)) * 0.7;
    candles.push({ date, open, high, low, close });
  }
  candles[candles.length - 1].close = 212.85;
  candles[candles.length - 1].high = Math.max(candles[candles.length - 1].high, 214.17);
  candles[candles.length - 1].low = Math.min(candles[candles.length - 1].low, 206.58);
  return candles;
}

function makeFallbackNvdaCandles() {
  const candles = [];
  let close = 146;
  for (let i = 54; i >= 1; i--) {
    const date = new Date("2026-05-01T12:00:00");
    date.setDate(date.getDate() - i);
    const wave = Math.sin(i / 4.8) * 2.6;
    const drift = (54 - i) * 0.92;
    const open = close + Math.cos(i * 1.7) * 2.1;
    close = 145 + drift + wave;
    const high = Math.max(open, close) + 1.4 + Math.abs(Math.sin(i)) * 2.8;
    const low = Math.min(open, close) - 1.2 - Math.abs(Math.cos(i)) * 2.4;
    candles.push({ date, open, high, low, close });
  }
  return candles.concat([
    { date: new Date("2026-05-01T12:00:00"), open: 201.28, high: 203.00, low: 197.12, close: 198.45 },
    { date: new Date("2026-05-04T12:00:00"), open: 199.50, high: 201.73, low: 194.74, close: 198.48 },
    { date: new Date("2026-05-05T12:00:00"), open: 199.30, high: 200.24, low: 196.03, close: 196.50 },
    { date: new Date("2026-05-06T12:00:00"), open: 199.89, high: 208.26, low: 198.61, close: 207.83 },
    { date: new Date("2026-05-07T12:00:00"), open: 208.34, high: 214.17, low: 206.58, close: 212.85 },
  ]);
}

function drawNvdaChart() {
  const candles = getNvdaRangeCandles();
  nvdaCtx.clearRect(0, 0, nvdaCanvas.width, nvdaCanvas.height);
  nvdaCtx.fillStyle = "#090b10";
  nvdaCtx.fillRect(0, 0, nvdaCanvas.width, nvdaCanvas.height);
  if (!candles.length) return;

  const pad = { left: 62, right: 24, top: 42, bottom: 58 };
  const highs = candles.map((candle) => candle.high);
  const lows = candles.map((candle) => candle.low);
  const max = Math.max(...highs);
  const min = Math.min(...lows);
  const range = Math.max(1, max - min);
  const plotW = nvdaCanvas.width - pad.left - pad.right;
  const plotH = nvdaCanvas.height - pad.top - pad.bottom;
  const yFor = (value) => pad.top + (max - value) / range * plotH;

  nvdaCtx.strokeStyle = "#252d3a";
  nvdaCtx.fillStyle = "#aeb7c4";
  nvdaCtx.font = "13px Arial";
  for (let i = 0; i <= 5; i++) {
    const y = pad.top + i / 5 * plotH;
    const value = max - i / 5 * range;
    nvdaCtx.beginPath();
    nvdaCtx.moveTo(pad.left, y);
    nvdaCtx.lineTo(nvdaCanvas.width - pad.right, y);
    nvdaCtx.stroke();
    nvdaCtx.fillText(`$${value.toFixed(2)}`, 8, y + 4);
  }

  const step = plotW / candles.length;
  const bodyW = Math.max(4, step * 0.62);
  candles.forEach((candle, index) => {
    const x = pad.left + index * step + step / 2;
    const up = candle.close >= candle.open;
    const color = up ? "#4fce86" : "#f45f67";
    nvdaCtx.strokeStyle = color;
    nvdaCtx.fillStyle = color;
    nvdaCtx.beginPath();
    nvdaCtx.moveTo(x, yFor(candle.high));
    nvdaCtx.lineTo(x, yFor(candle.low));
    nvdaCtx.stroke();
    const y = yFor(Math.max(candle.open, candle.close));
    const h = Math.max(2, Math.abs(yFor(candle.open) - yFor(candle.close)));
    nvdaCtx.fillRect(x - bodyW / 2, y, bodyW, h);
  });

  const first = candles[0];
  const last = candles[candles.length - 1];
  nvdaCtx.fillStyle = "#f6f2e8";
  nvdaCtx.font = "22px Arial";
  nvdaCtx.fillText("NVDA", pad.left, 28);
  nvdaCtx.fillText(nvdaState.range.toUpperCase(), pad.left + 72, 28);
  nvdaCtx.fillStyle = "#aeb7c4";
  nvdaCtx.font = "13px Arial";
  nvdaCtx.fillText(first.date.toLocaleDateString(), pad.left, nvdaCanvas.height - 18);
  nvdaCtx.fillText(last.date.toLocaleDateString(), nvdaCanvas.width - pad.right - 86, nvdaCanvas.height - 18);
  nvdaPriceEl.textContent = `Last: $${last.close.toFixed(2)}`;
  nvdaRangeEl.textContent = `Range: $${min.toFixed(2)}-$${max.toFixed(2)}`;
}

function getNvdaRangeCandles() {
  if (nvdaState.range === "1d") return nvdaState.intraday;
  if (nvdaState.range === "1w") return nvdaState.candles.slice(-5);
  return nvdaState.candles.slice(-22);
}

function drawCanvasBanner(ctx, canvas, text) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
  ctx.fillRect(0, canvas.height / 2 - 45, canvas.width, 90);
  ctx.fillStyle = "#f6f2e8";
  ctx.font = "34px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 12);
  ctx.textAlign = "start";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function arcadeLoop() {
  updateTetris();
  updatePong();
  drawTetris();
  drawPong();
  requestAnimationFrame(arcadeLoop);
}

resetMines();
resetBlocks();
resetTetris();
resetPong();
loadNvdaCandles();
leaderboardModeEl.style.display = "";
initSupabaseAuth();
arcadeLoop();
