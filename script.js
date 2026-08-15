document.addEventListener("DOMContentLoaded", () => {
  const passwordInput = document.getElementById("passwordInput");
  const toggleBtn = document.getElementById("toggleBtn");
  const copyBtn = document.getElementById("copyBtn");
  const generateBtn = document.getElementById("generateBtn");
  const meterBar = document.getElementById("meterBar");
  const strengthLabel = document.getElementById("strengthLabel");
  const scoreLabel = document.getElementById("scoreLabel");
  const crackTime = document.getElementById("crackTime");
  const entropyBits = document.getElementById("entropyBits");

  const rules = {
    length: document.getElementById("rule-length"),
    upper: document.getElementById("rule-upper"),
    lower: document.getElementById("rule-lower"),
    number: document.getElementById("rule-number"),
    special: document.getElementById("rule-special"),
  };

  // Toggle Visibility
  toggleBtn.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    toggleBtn.innerHTML = isPassword ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
  });

  // Copy Password
  copyBtn.addEventListener("click", () => {
    if (!passwordInput.value) return;
    navigator.clipboard.writeText(passwordInput.value);
    copyBtn.innerHTML = '<i class="fa-solid fa-check" style="color: #22c55e;"></i>';
    setTimeout(() => {
      copyBtn.innerHTML = '<i class="fa-solid fa-copy"></i>';
    }, 1500);
  });

  // Generate Strong Password (All rules pass)
  generateBtn.addEventListener("click", () => {
    const uppers = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowers = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|";
    const all = uppers + lowers + numbers + symbols;

    let generated = [
      uppers[Math.floor(Math.random() * uppers.length)],
      lowers[Math.floor(Math.random() * lowers.length)],
      numbers[Math.floor(Math.random() * numbers.length)],
      symbols[Math.floor(Math.random() * symbols.length)]
    ];

    for (let i = 4; i < 14; i++) {
      generated.push(all[Math.floor(Math.random() * all.length)]);
    }

    passwordInput.value = generated.sort(() => 0.5 - Math.random()).join("");
    passwordInput.dispatchEvent(new Event("input"));
  });

  // Input Event
  passwordInput.addEventListener("input", () => {
    const pwd = passwordInput.value;
    const analysis = analyzePassword(pwd);
    updateUI(pwd, analysis);
  });

  function analyzePassword(pwd) {
    if (!pwd) return null;

    const checks = {
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd),
    };

    // Passed rules count (0 to 5)
    const passedCount = Object.values(checks).filter(Boolean).length;

    // Strict Strength Logic
    let label = "Weak";
    let color = "#ef4444";
    let score = (passedCount / 5) * 100;

    // Strict rule: ALL 5 conditions must be met for Strong / Very Strong
    if (passedCount === 5) {
      if (pwd.length >= 12) {
        label = "Very Strong";
        color = "#22c55e"; // Green
      } else {
        label = "Strong";
        color = "#10b981"; // Light Green
      }
    } else if (passedCount >= 3) {
      label = "Medium";
      color = "#f59e0b"; // Orange
    } else {
      label = "Weak";
      color = "#ef4444"; // Red
    }

    // Entropy & Crack Time
    let poolSize = 0;
    if (checks.lower) poolSize += 26;
    if (checks.upper) poolSize += 26;
    if (checks.number) poolSize += 10;
    if (checks.special) poolSize += 32;

    const entropy = poolSize > 0 ? Math.floor(pwd.length * Math.log2(poolSize)) : 0;
    const combinations = Math.pow(poolSize || 1, pwd.length);
    const seconds = combinations / 10000000000;

    return { score, label, color, entropy, checks, timeStr: formatTime(seconds) };
  }

  function formatTime(seconds) {
    if (seconds < 1) return "Instant";
    if (seconds < 60) return `${Math.floor(seconds)} secs`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} mins`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours`;
    if (seconds < 31536000) return `${Math.floor(seconds / 86400)} days`;
    return "Years 🔒";
  }

  function updateUI(pwd, analysis) {
    if (!pwd || !analysis) {
      meterBar.style.width = "0%";
      strengthLabel.textContent = "None";
      strengthLabel.style.color = "var(--text-main)";
      scoreLabel.textContent = "0 / 100";
      crackTime.textContent = "Instant";
      entropyBits.textContent = "0 bits";
      Object.values(rules).forEach(el => {
        el.classList.remove("valid");
        el.querySelector("i").className = "fa-solid fa-circle-xmark";
      });
      return;
    }

    const { score, label, color, entropy, checks, timeStr } = analysis;

    meterBar.style.width = `${score}%`;
    meterBar.style.backgroundColor = color;
    strengthLabel.textContent = label;
    strengthLabel.style.color = color;
    scoreLabel.textContent = `${score} / 100`;
    crackTime.textContent = timeStr;
    entropyBits.textContent = `${entropy} bits`;

    // Rule Badges UI Update
    for (const rule in rules) {
      const icon = rules[rule].querySelector("i");
      if (checks[rule]) {
        rules[rule].classList.add("valid");
        icon.className = "fa-solid fa-circle-check";
      } else {
        rules[rule].classList.remove("valid");
        icon.className = "fa-solid fa-circle-xmark";
      }
    }
  }
});