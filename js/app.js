
// KINETIQ — conexión del frontend con el backend.
// Las consultas se anonimizan antes de enviarse al servidor.
"use strict";

const API_BASE_URL = window.KINETIQ_API_URL || "http://localhost:3000";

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

let lastQuestion = "";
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

  lastQuestionIsHighImpact =
    window.KinetiqResponsibleUse.isHighImpact(safeQuestion);

  highImpactNotice.classList.toggle("hidden", !lastQuestionIsHighImpact);
}

function addMessage(label, message, isUser = false) {
  const article = document.createElement("article");
  article.className = isUser
    ? "flex justify-end"
    : "flex justify-start";

  const container = document.createElement("div");
  container.className = isUser
    ? "max-w-[88%] rounded-2xl rounded-br-sm border border-rose/15 bg-rose/[.045] px-5 py-3.5"
    : "max-w-[92%] rounded-2xl rounded-bl-sm border border-white/[.08] bg-white/[.025] px-5 py-4";

  const title = document.createElement("p");
  title.className = "mb-2 text-[8px] font-medium uppercase tracking-[.17em] text-rose/90";
  title.textContent = label;

  const text = document.createElement("p");
  text.className = "text-[12px] leading-6 text-zinc-200";
  text.style.whiteSpace = "pre-wrap";
  text.textContent = message;

  container.append(title, text);
  article.appendChild(container);
  conversation.replaceChildren(article);

  return container;
}

function showAnswer(question, answer, disclaimer) {
  conversation.replaceChildren();

  addMessage("Tu consulta", question, true);
  addMessage("KINETIQ · RESPUESTA", answer);

  if (disclaimer) {
    const notice = document.createElement("p");
    notice.className = "mt-3 text-[9px] leading-5 text-zinc-500";
    notice.textContent = disclaimer;
    conversation.appendChild(notice);
  }
}

async function sendQuestion(question) {
  lastQuestion = question;

  showState("loading");
  sendButton.disabled = true;
  retryButton.disabled = true;

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ question })
    });

    const data = await response.json();

    if (response.status === 422 && data.needsHuman) {
      highImpactNotice.classList.remove("hidden");
      showAnswer(
        question,
        data.error || "Esta consulta necesita orientación profesional.",
        "KINETIQ no ofrece diagnósticos ni tratamientos personalizados."
      );
      showState("answer");
      return;
    }

    if (!response.ok) {
      throw new Error(data.error || "No fue posible procesar tu consulta.");
    }

    if (typeof data.answer !== "string" || !data.answer.trim()) {
      throw new Error("El servicio no devolvió una respuesta válida.");
    }

    showAnswer(question, data.answer, data.disclaimer);
    showState("answer");

  } catch (error) {
    console.error("[KINETIQ] Error de conexión:", error.message);
    showState("error");

    if (lastQuestionIsHighImpact) {
      highImpactNotice.classList.remove("hidden");
    }

  } finally {
    sendButton.disabled = false;
    retryButton.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const originalQuestion = input.value.trim();
  if (!originalQuestion) return;

  if (originalQuestion.length > 500) {
    privacyFeedback.textContent =
      "La consulta no puede superar los 500 caracteres.";
    privacyFeedback.classList.remove("hidden");
    return;
  }

  // Anonimizar antes de enviar cualquier dato al backend.
  const safeQuestion =
    window.KinetiqResponsibleUse.hidePersonalData(originalQuestion);

  updateSafetyNotices(originalQuestion, safeQuestion);
  sendQuestion(safeQuestion);
});

retryButton.addEventListener("click", () => {
  if (lastQuestion) {
    sendQuestion(lastQuestion);
  }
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

showState("answer");
