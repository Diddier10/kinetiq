// KINETIQ Signature Edition — interacción de maqueta (sin API conectada)
    const form = document.querySelector("#question-form");
    const input = document.querySelector("#question");
    const conversation = document.querySelector("#conversation-example");
    const emptyState = document.querySelector("#empty-state");
    const loadingState = document.querySelector("#loading-state");
    const errorState = document.querySelector("#error-state");
    const sendButton = document.querySelector("#send-button");
    const retryButton = document.querySelector("#retry-button");
    let lastQuestion = "";
    let pendingTimer;

    function showState(state) {
      conversation.classList.toggle("hidden", state === "empty");
      emptyState.classList.toggle("hidden", state !== "empty");
      loadingState.classList.toggle("hidden", state !== "loading");
      errorState.classList.toggle("hidden", state !== "error");
    }

    function simulateQuestion(question) {
      lastQuestion = question;
      clearTimeout(pendingTimer);
      showState("loading");
      sendButton.disabled = true;
      pendingTimer = window.setTimeout(() => {
        sendButton.disabled = false;
        showState("error");
      }, 1500);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = input.value.trim();
      if (question) simulateQuestion(question);
    });

    retryButton.addEventListener("click", () => {
      if (lastQuestion) simulateQuestion(lastQuestion);
    });

    document.querySelectorAll(".suggestion").forEach((button) => {
      button.addEventListener("click", () => {
        input.value = button.dataset.prompt;
        input.focus();
        showState("empty");
      });
    });

    showState("answer");
