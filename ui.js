console.log("[Run2AI] ui.js 已載入");


// =====================================
// Subjective Input
// =====================================

/**
 * 顯示主觀感受輸入視窗。
 *
 * 回傳值：
 *
 * 使用者按下「整理報告」：
 * {
 *   rpe: 4,
 *   feeling: "今天前段很輕鬆。",
 *   skipped: false
 * }
 *
 * 使用者按下「跳過」：
 * {
 *   rpe: null,
 *   feeling: "",
 *   skipped: true
 * }
 *
 * 使用者按下「取消」：
 * null
 */
function showSubjectiveInput() {
  return new Promise(resolve => {
    document.getElementById("run2ai-overlay")?.remove();

    const overlay = document.createElement("div");
    overlay.id = "run2ai-overlay";

    const panel = document.createElement("div");
    panel.id = "run2ai-panel";

    panel.classList.add("run2ai-subjective-panel");

    const title = document.createElement("h2");
    title.textContent = "🏃‍♂️Run2AI🤖";

    const description = document.createElement("p");
    description.textContent =
      "請先記錄當下最真實的感受，再整理 Garmin 數據。";

    // ---------------------------------
    // RPE
    // ---------------------------------

    const rpeLabel = document.createElement("label");
    rpeLabel.textContent = "RPE（1–10）";

    const rpeHint = document.createElement("p");
    rpeHint.textContent =
    "1 = 輕鬆　10 = 極限";
    rpeHint.className = "run2ai-rpe-hint";

    const rpeScale = document.createElement("div");
    rpeScale.id = "run2ai-rpe-scale";

    let selectedRpe = null;

    for (let value = 1; value <= 10; value += 1) {
    const rpeButton = document.createElement("button");

    rpeButton.type = "button";
    rpeButton.className = "run2ai-rpe-button";
    rpeButton.textContent = String(value);
    rpeButton.dataset.value = String(value);

    rpeButton.addEventListener("click", () => {
        selectedRpe = value;

        rpeScale
        .querySelectorAll(".run2ai-rpe-button")
        .forEach(button => {
            button.classList.remove("is-selected");
        });

        rpeButton.classList.add("is-selected");
        validationMessage.hidden = true;
    });

    rpeScale.appendChild(rpeButton);
    }

    // ---------------------------------
    // Feeling
    // ---------------------------------

    const feelingLabel = document.createElement("label");
    feelingLabel.htmlFor = "run2ai-feeling";
    feelingLabel.textContent = "今天跑起來如何？";

    const feelingInput = document.createElement("textarea");
    feelingInput.id = "run2ai-feeling";
    feelingInput.rows = 5;
    feelingInput.placeholder =
      "例如：今天前段很輕鬆，後段開始覺得有點熱。";

    // ---------------------------------
    // Validation message
    // ---------------------------------

    const validationMessage = document.createElement("p");
    validationMessage.id = "run2ai-validation-message";
    validationMessage.hidden = true;

    // ---------------------------------
    // Buttons
    // ---------------------------------

    const cancelButton = document.createElement("button");
    cancelButton.id = "run2ai-cancel-button";
    cancelButton.type = "button";
    cancelButton.textContent = "取消";

    const skipButton = document.createElement("button");
    skipButton.id = "run2ai-skip-button";
    skipButton.type = "button";
    skipButton.textContent = "跳過";

    const submitButton = document.createElement("button");
    submitButton.id = "run2ai-submit-button";
    submitButton.type = "button";
    submitButton.textContent = "整理報告";

    const buttonArea = document.createElement("div");
    buttonArea.id = "run2ai-button-area";

    buttonArea.append(
      cancelButton,
      skipButton,
      submitButton
    );

    // ---------------------------------
    // Events
    // ---------------------------------

    cancelButton.addEventListener("click", () => {
      overlay.remove();
      resolve(null);
    });

    skipButton.addEventListener("click", () => {
      overlay.remove();

      resolve({
        rpe: null,
        feeling: "",
        skipped: true
      });
    });

    submitButton.addEventListener("click", () => {
      const feeling = feelingInput.value.trim();

      /*
       * 允許其中一項留空，但若兩項都沒有填，
       * 引導使用者直接使用「跳過」。
       */
      if (selectedRpe === null && !feeling) {
        validationMessage.textContent =
          "尚未填寫內容；若不想填寫，請按「跳過」。";

        validationMessage.hidden = false;
        return;
      }

      overlay.remove();

      resolve({
        rpe: selectedRpe,
        feeling,
        skipped: false
      });
    });

    /*
     * 點擊背景不直接關閉，
     * 避免跑者已輸入的心得不小心消失。
     */

    panel.append(
      title,
      description,
      rpeLabel,
      rpeHint,
      rpeScale,
      feelingLabel,
      feelingInput,
      validationMessage,
      buttonArea
    );

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

  });
}


// =====================================
// Report Preview
// =====================================

function showReportPreview(markdown) {
  document.getElementById("run2ai-overlay")?.remove();

  const overlay = document.createElement("div");
  overlay.id = "run2ai-overlay";

  const panel = document.createElement("div");
  panel.id = "run2ai-panel";

  const title = document.createElement("h2");
  title.textContent = "Run2AI 報告預覽";

  const preview = document.createElement("textarea");
  preview.id = "run2ai-preview";
  preview.readOnly = true;
  preview.value = markdown;

  const copyButton = document.createElement("button");
  copyButton.id = "run2ai-copy-button";
  copyButton.type = "button";
  copyButton.textContent = "複製 Markdown";

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(
        preview.value
      );

      copyButton.textContent = "已複製";

      window.setTimeout(() => {
        copyButton.textContent = "複製 Markdown";
      }, 1500);
    } catch (error) {
      console.error(
        "[Run2AI] 複製失敗：",
        error
      );

      preview.focus();
      preview.select();

      copyButton.textContent = "請按 Ctrl+C";
    }
  });

  const closeButton = document.createElement("button");
  closeButton.id = "run2ai-close-button";
  closeButton.type = "button";
  closeButton.textContent = "關閉";

  closeButton.addEventListener("click", () => {
    overlay.remove();
  });

  const buttonArea = document.createElement("div");
  buttonArea.id = "run2ai-button-area";

  buttonArea.append(
    copyButton,
    closeButton
  );

  panel.append(
    title,
    preview,
    buttonArea
  );

  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", event => {
    if (event.target === overlay) {
      overlay.remove();
    }
  });
}


// =====================================
// Error UI
// =====================================

function showRun2AIError(error) {
  const message =
    error instanceof Error
      ? error.message
      : "發生未知錯誤";

  console.error(
    "[Run2AI] 報告產生失敗：",
    error
  );

  window.alert(
    `報告產生失敗：${message}`
  );
}


// =====================================
// Run2AI Button
// =====================================

function createRun2AIButton() {
  let activityId;

  try {
    activityId = getActivityId();
  } catch (error) {
    return;
  }

  if (!activityId) {
    return;
  }

  if (
    document.getElementById("run2ai-button")
  ) {
    return;
  }

  const button = document.createElement("button");

  button.id = "run2ai-button";
  button.type = "button";
  button.textContent = "建立訓練摘要";

  button.addEventListener("click", async () => {
    try {
      button.disabled = true;
      button.textContent = "等待輸入…";

      /*
       * 先取得主觀感受，
       * 此時尚未顯示或整理 Garmin 數據。
       */
      const subjective =
        await showSubjectiveInput();

      /*
       * 使用者按下取消，不產生報告。
       */
      if (subjective === null) {
        return;
      }

      button.textContent = "正在整理…";

      const currentActivityId =
        getActivityId();

      /*
       * subjective 將在下一步交給 main.js。
       */
      const result =
        await generateRun2AIReport(
          currentActivityId,
          subjective
        );

      if (
        !result ||
        typeof result.markdown !== "string"
      ) {
        throw new Error(
          "報告內容產生失敗"
        );
      }

      showReportPreview(
        result.markdown
      );

      console.log(
        "[Run2AI] 報告產生完成：",
        {
          activityId: currentActivityId,
          subjective
        }
      );
    } catch (error) {
      showRun2AIError(error);
    } finally {
      button.disabled = false;
      button.textContent = "建立訓練摘要";
    }
  });

  document.body.appendChild(button);

  console.log(
    "[Run2AI] 按鈕已建立，活動 ID：",
    activityId
  );
}


// =====================================
// Page Watcher
// =====================================

let lastRun2AIUrl = window.location.href;

function handleRun2AIPageChange() {
  const currentUrl = window.location.href;

  if (currentUrl !== lastRun2AIUrl) {
    lastRun2AIUrl = currentUrl;

    document
      .getElementById("run2ai-button")
      ?.remove();

    document
      .getElementById("run2ai-overlay")
      ?.remove();
  }

  createRun2AIButton();
}


// =====================================
// Initialize
// =====================================

function initializeRun2AIUI() {
  createRun2AIButton();

  window.setInterval(() => {
    handleRun2AIPageChange();
  }, 500);
}

initializeRun2AIUI();