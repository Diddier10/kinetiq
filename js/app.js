// KINETIQ — interacción de maqueta con controles de uso responsable.
// No hay API conectada: la consulta se anonimiza localmente y el resultado se simula.
"use strict";

const form = document.querySelector("#question-form");
const input = document.querySelector("#question");
const conversation = document.querySelector("#conversation-example");
const emptyState = document.querySelector("#empty-state");
const loadingState = document.querySelector("#loading-state");
const errorState = document.querySelector("#error-state");
const highImpactNotice = document.querySelector("#high-impact-notice");
const privacyFeedback = document.querySelector("#privacy-feedback");
const sendButton = document.querySelector("#send-button");
const retryButton = document.querySelector("#retry-button");

let lastQuestion = ""; // Solo conserva la versión anonimizada.
let pendingTimer = null;
let lastQuestionIsHighImpact = false;

function showState(state) {
  conversation.classList.toggle("hidden", state !== "answer");
  emptyState.classList.toggle("hidden", state !== "empty");
  loadingState.classList.toggle("hidden", state !== "loading");
  errorState.classList.toggle("hidden", state !== "error");
}

function updateSafetyNotices(originalQuestion, safeQuestion) {
  const wasRedacted = safeQuestion !== originalQuestion;
  privacyFeedback.textContent = wasRedacted
    ? "Por privacidad, se ocultaron datos personales reconocibles antes de procesar la consulta."
    : "No se detectaron correos, celulares ni documentos reconocibles en esta consulta.";
  privacyFeedback.classList.remove("hidden");

  lastQuestionIsHighImpact = window.KinetiqResponsibleUse.isHighImpact(safeQuestion);
  highImpactNotice.classList.toggle("hidden", !lastQuestionIsHighImpact);
}

function simulateQuestion(question) {
  lastQuestion = question;
  clearTimeout(pendingTimer);
  showState("loading");
  sendButton.disabled = true;
  pendingTimer = window.setTimeout(() => {
    sendButton.disabled = false;
    showState("error");
    if (lastQuestionIsHighImpact) highImpactNotice.classList.remove("hidden");
  }, 1500);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const originalQuestion = input.value.trim();
  if (!originalQuestion) return;

  // Anonimizar ANTES de cualquier posible llamada futura a una API.
  const safeQuestion = window.KinetiqResponsibleUse.hidePersonalData(originalQuestion);
  updateSafetyNotices(originalQuestion, safeQuestion);
  simulateQuestion(safeQuestion);
});

retryButton.addEventListener("click", () => {
  if (lastQuestion) simulateQuestion(lastQuestion);
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    input.focus();
    privacyFeedback.classList.add("hidden");
    highImpactNotice.classList.add("hidden");
    showState("empty");
  });
});

// Fuente ilustrativa de la respuesta de ejemplo.
// En producción, la lista debe proceder de las fuentes realmente recuperadas.
const exampleSources = ["Academy of Nutrition and Dietetics"];
const sourceNotice = window.KinetiqResponsibleUse.buildSourcesNotice(exampleSources);
const sourceNoticeElement = document.querySelector("#source-transparency");
if (sourceNoticeElement) sourceNoticeElement.textContent = sourceNotice;

showState("answer");
