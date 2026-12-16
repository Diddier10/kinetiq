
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

// Formato Markdown básico y seguro: nunca interpreta HTML del modelo.
function appendInlineFormatting(parent, value) {
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|`[^`]+`)/g;
  const parts = value.split(pattern);

  parts.forEach((part) => {
    if (!part) return;

    let element;

    if (
      (part.startsWith("**") && part.endsWith("**")) ||
      (part.startsWith("__") && part.endsWith("__"))
    ) {
      element = document.createElement("strong");
      element.className = "font-semibold text-ivory";
      element.textContent = part.slice(2, -2);
    } else if (part.startsWith("*") && part.endsWith("*")) {
      element = document.createElement("em");
      element.className = "italic text-zinc-200";
      element.textContent = part.slice(1, -1);
    } else if (part.startsWith("`") && part.endsWith("`")) {
      element = document.createElement("code");
      element.className = "rounded bg-white/[.08] px-1.5 py-0.5 text-rose";
      element.textContent = part.slice(1, -1);
    } else {
      element = document.createTextNode(part);
    }

    parent.appendChild(element);
  });
}

function renderMarkdown(container, markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  let list = null;

  function closeList() {
    if (list) {
      container.appendChild(list);
      list = null;
    }
  }

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (!line) {
      closeList();
      return;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      closeList();
      const divider = document.createElement("hr");
      divider.className = "my-5 border-white/[.10]";
      container.appendChild(divider);
      return;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      closeList();
      const title = document.createElement(
        heading[1].length === 1 ? "h3" : "h4"
      );
      title.className = "mb-2 mt-4 text-sm font-semibold text-rose";
      appendInlineFormatting(title, heading[2]);
      container.appendChild(title);
      return;
    }

    const bullet = line.match(/^[-*]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);

    if (bullet || numbered) {
      const isNumbered = Boolean(numbered);
      const desiredType = isNumbered ? "ol" : "ul";

      if (!list || list.tagName.toLowerCase() !== desiredType) {
        closeList();
        list = document.createElement(desiredType);
        list.className = isNumbered
          ? "my-2 list-decimal space-y-2 pl-5 text-zinc-300"
          : "my-2 list-disc space-y-2 pl-5 text-zinc-300";
      }

      const item = document.createElement("li");
      item.className = "pl-1 text-[12px] leading-6";
      appendInlineFormatting(item, (bullet || numbered)[1]);
      list.appendChild(item);
      return;
    }

    closeList();

    const paragraph = document.createElement("p");
    paragraph.className = "my-2 text-[12px] leading-7 text-zinc-300";
    appendInlineFormatting(paragraph, line);
    container.appendChild(paragraph);
  });

  closeList();
}

function addMessage(label, message, isUser = false) {
  const article = document.createElement("article");
  article.className = isUser
    ? "flex justify-end"
    : "flex items-start gap-3 sm:gap-4";

  if (!isUser) {
    const avatar = document.createElement("span");
    avatar.className =
      "grid h-8 w-8 shrink-0 place-items-center rounded-full border border-rose/30 font-display text-sm italic text-rose";
    avatar.textContent = "K";
    article.appendChild(avatar);
  }

  const container = document.createElement("div");
  container.className = isUser
    ? "max-w-[88%] rounded-2xl rounded-br-sm border border-rose/15 bg-rose/[.045] px-5 py-3.5"
    : "min-w-0 max-w-[92%] flex-1 rounded-2xl rounded-bl-sm border border-white/[.08] bg-white/[.025] px-5 py-4";

  const title = document.createElement("p");
  title.className =
    "mb-3 text-[8px] font-medium uppercase tracking-[.17em] text-rose/90";
  title.textContent = label;

  const content = document.createElement("div");

  if (isUser) {
    content.className = "text-[12px] leading-6 text-zinc-200";
    content.textContent = message;
  } else {
    content.className = "space-y-2";
    renderMarkdown(content, message);
  }

  container.append(title, content);
  article.appendChild(container);
  conversation.appendChild(article);
}

function showAnswer(question, answer, disclaimer) {
  conversation.replaceChildren();

  addMessage("Tu consulta", question, true);
  addMessage("KINETIQ · RESPUESTA", answer);

  if (disclaimer) {
    const notice = document.createElement("p");
    notice.className =
      "ml-11 mt-3 text-[9px] leading-5 text-zinc-500";
    notice.textContent = disclaimer;
    conversation.appendChild(notice);
  }
}

function updateSafetyNotices(originalQuestion, safeQuestion) {
  const wasRedacted = safeQuestion !== originalQuestion;

  privacyFeedback.textContent = wasRedacted
    ? "Por privacidad, se ocultaron datos personales reconocibles antes de procesar la consulta."
    : "No se detectaron datos personales reconocibles en esta consulta.";

  privacyFeedback.classList.remove("hidden");

  lastQuestionIsHighImpact =
    window.KinetiqResponsibleUse.isHighImpact(safeQuestion);

  highImpactNotice.classList.toggle("hidden", !lastQuestionIsHighImpact);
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

    const data = await response.json().catch(() => ({}));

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
      throw new Error(
        data.error || `El servidor respondió con estado ${response.status}.`
      );
    }

    if (typeof data.answer !== "string" || !data.answer.trim()) {
      throw new Error("El servicio no devolvió una respuesta válida.");
    }

    showAnswer(question, data.answer, data.disclaimer);
    showState("answer");

  } catch (error) {
    console.error("[KINETIQ] Error de consulta:", error);
    const errorText = errorState.querySelector("p");

    if (errorText) {
      errorText.textContent =
        error.message === "Failed to fetch"
          ? "No pudimos conectar con el servicio. Comprueba tu conexión e inténtalo de nuevo."
          : error.message;
    }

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

  const safeQuestion =
    window.KinetiqResponsibleUse.hidePersonalData(originalQuestion);

  updateSafetyNotices(originalQuestion, safeQuestion);
  input.value = "";
  sendQuestion(safeQuestion);
});

retryButton.addEventListener("click", () => {
  if (lastQuestion) sendQuestion(lastQuestion);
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

// Iniciar con el estado vacío, sin mostrar una conversación ficticia.
showState("empty");
