const $ = (id) => document.getElementById(id);
const loginTab = $("loginTab"), signupTab = $("signupTab");
const loginForm = $("loginForm"), signupForm = $("signupForm");
let toastTimer;

function showToast(message, type = "success") {
  const toast = $("toast");
  $("toastMessage").textContent = message;
  toast.querySelector(".toast-icon").textContent = type === "error" ? "!" : "✓";
  toast.querySelector(".toast-icon").style.background = type === "error" ? "#bd536b" : "#2c9d79";
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}
function switchForm(mode) {
  const isSignup = mode === "signup";
  loginForm.classList.toggle("hidden", isSignup);
  signupForm.classList.toggle("hidden", !isSignup);
  loginTab.classList.toggle("active", !isSignup);
  signupTab.classList.toggle("active", isSignup);
  loginTab.setAttribute("aria-selected", String(!isSignup));
  signupTab.setAttribute("aria-selected", String(isSignup));
  $("tabIndicator").classList.toggle("right", isSignup);
  $("formEyebrow").textContent = isSignup ? "GET STARTED FOR FREE" : "WELCOME BACK";
  $("formTitle").textContent = isSignup ? "Create your account" : "Sign in to Nova";
  $("formSubtitle").textContent = isSignup ? "A few details and you’re ready to go." : "Enter your details to access your account.";
  clearErrors();
}
loginTab.addEventListener("click", () => switchForm("login"));
signupTab.addEventListener("click", () => switchForm("signup"));

function setError(inputId, message) {
  const input = $(inputId);
  const error = $(inputId + "Error");
  if (error) error.textContent = message || "";
  const wrap = input?.closest(".input-wrap");
  if (wrap) {
    wrap.classList.toggle("invalid", Boolean(message));
    if (!message && input.value.trim()) wrap.classList.add("valid");
    else wrap.classList.remove("valid");
  }
}
function clearErrors() {
  document.querySelectorAll(".field-error").forEach(el => el.textContent = "");
  document.querySelectorAll(".input-wrap").forEach(el => el.classList.remove("invalid", "valid"));
}
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
function validEmail(value) { return emailRegex.test(value.trim()); }

function validateLogin() {
  let valid = true;
  const email = $("loginEmail").value;
  const password = $("loginPassword").value;
  if (!validEmail(email)) { setError("loginEmail", "Enter a valid email address."); valid = false; }
  else setError("loginEmail", "");
  if (!password.trim()) { setError("loginPassword", "Please enter your password."); valid = false; }
  else setError("loginPassword", "");
  return valid;
}
function validateSignup() {
  let valid = true;
  const name = $("fullName").value.trim();
  const email = $("signupEmail").value;
  const password = $("signupPassword").value;
  const confirm = $("confirmPassword").value;
  if (name.length < 2) { $("fullNameError").textContent = "Enter your name (at least 2 characters)."; valid = false; }
  else $("fullNameError").textContent = "";
  if (!validEmail(email)) { setError("signupEmail", "Enter a valid email address."); valid = false; }
  else setError("signupEmail", "");
  if (!passwordRegex.test(password)) { setError("signupPassword", "Use 8+ characters with uppercase, lowercase, number and symbol."); valid = false; }
  else setError("signupPassword", "");
  if (!confirm || confirm !== password) { setError("confirmPassword", "Your passwords do not match."); valid = false; }
  else setError("confirmPassword", "");
  if (!$("terms").checked) { $("termsError").textContent = "Please accept the Terms & Conditions."; valid = false; }
  else $("termsError").textContent = "";
  return valid;
}
function simulateSubmit(button, message) {
  const label = button.querySelector("span");
  const original = label.textContent;
  button.disabled = true;
  label.textContent = "Please wait...";
  button.style.opacity = ".75";
  setTimeout(() => {
    label.textContent = original;
    button.disabled = false;
    button.style.opacity = "";
    showToast(message);
  }, 850);
}
loginForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!validateLogin()) return showToast("Please correct the highlighted fields.", "error");
  simulateSubmit(loginForm.querySelector(".primary-btn"), "Demo validation successful — no sign-in occurred.");
});
signupForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!validateSignup()) return showToast("Please check your registration details.", "error");
  simulateSubmit(signupForm.querySelector(".primary-btn"), "Details validated — no account was created.");
});

// Live validation and password meter
["loginEmail", "loginPassword", "signupEmail", "signupPassword", "confirmPassword", "fullName"].forEach(id => {
  $(id).addEventListener("input", () => {
    if (id === "loginEmail" && $("loginEmail").value) setError(id, validEmail($(id).value) ? "" : "Enter a valid email address.");
    if (id === "signupEmail" && $("signupEmail").value) setError(id, validEmail($(id).value) ? "" : "Enter a valid email address.");
    if (id === "signupPassword") updateStrength();
    if (id === "confirmPassword" && $("confirmPassword").value) setError(id, $("confirmPassword").value === $("signupPassword").value ? "" : "Your passwords do not match.");
    if (id === "fullName" && $("fullName").value.trim().length >= 2) $("fullNameError").textContent = "";
    if (id === "loginPassword" && $("loginPassword").value) setError(id, "");
  });
});
function updateStrength() {
  const value = $("signupPassword").value;
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  const bar = $("strengthBar"), text = $("strengthText");
  const levels = [
    {width:"0%",label:"Password strength",color:"transparent"},
    {width:"25%",label:"Weak",color:"#e16c81"},
    {width:"50%",label:"Fair",color:"#e7aa55"},
    {width:"75%",label:"Good",color:"#79a6e8"},
    {width:"100%",label:"Strong",color:"#47bd91"}
  ];
  bar.style.width = levels[score].width;
  bar.style.background = levels[score].color;
  text.textContent = levels[score].label;
}

// Show/hide password controls
document.querySelectorAll("[data-toggle]").forEach(button => {
  button.addEventListener("click", () => {
    const input = $(button.dataset.toggle);
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    button.textContent = visible ? "Hide" : "Show";
    button.setAttribute("aria-label", visible ? "Hide password" : "Show password");
  });
});

// Forgot password modal
const modal = $("forgotModal");
function openModal() { modal.classList.remove("hidden"); $("forgotEmail").value = $("loginEmail").value; $("forgotEmail").focus(); }
function closeModal() { modal.classList.add("hidden"); $("forgotEmailError").textContent = ""; }
$("forgotLink").addEventListener("click", openModal);
$("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
$("forgotForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!validEmail($("forgotEmail").value)) { $("forgotEmailError").textContent = "Enter a valid email address."; return; }
  closeModal();
  showToast("Demo only — no reset email was sent.");
});

// Theme toggle
$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
  const light = document.body.classList.contains("light");
  $("themeIcon").textContent = light ? "☾" : "☼";
  $("themeToggle").querySelector(".theme-label").textContent = light ? "Dark mode" : "Light mode";
});

// Social buttons and informational links
document.querySelectorAll("[data-social]").forEach(button => {
  button.addEventListener("click", () => showToast(`${button.dataset.social} sign-in is a UI demo only.`));
});
$("termsLink").addEventListener("click", e => {
  e.preventDefault();
  showToast("Demo terms: this page does not collect or store your details.");
});
$("terms").addEventListener("change", () => { if ($("terms").checked) $("termsError").textContent = ""; });

// Avoid browser validation bubbles; custom messages are used throughout.
document.querySelectorAll("form").forEach(form => form.setAttribute("novalidate", "true"));
