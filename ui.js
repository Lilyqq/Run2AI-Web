console.log("[Run2AI] ui.js 已載入");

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
      await navigator.clipboard.writeText(preview.value);

      copyButton.textContent = "已複製";

      window.setTimeout(() => {
        copyButton.textContent = "複製 Markdown";
      }, 1500);
    } catch (error) {
      console.error("[Run2AI] 複製失敗：", error);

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
  buttonArea.append(copyButton, closeButton);

  panel.append(title, preview, buttonArea);
  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  // 點擊黑色背景時關閉視窗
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

  console.error("[Run2AI] 報告產生失敗：", error);

  window.alert(`報告產生失敗：${message}`);
}


// =====================================
// Run2AI Button
// =====================================

function createRun2AIButton() {
  let activityId;

  try {
    activityId = getActivityId();
  } catch (error) {
    // 目前不是 Garmin 活動詳細頁，不建立按鈕
    return;
  }

  if (!activityId) {
    return;
  }

  if (document.getElementById("run2ai-button")) {
    return;
  }

  const button = document.createElement("button");

  button.id = "run2ai-button";
  button.type = "button";
  button.textContent = "產生 AI 報告";

  button.addEventListener("click", async () => {
    try {
      button.disabled = true;
      button.textContent = "正在整理…";

      /*
       * generateRun2AIReport() 來自 main.js
       * getActivityId() 來自 page-data.js
       */
      const currentActivityId = getActivityId();

      const result =
        await generateRun2AIReport(currentActivityId);

      if (!result || typeof result.markdown !== "string") {
        throw new Error("報告內容產生失敗");
      }

      showReportPreview(result.markdown);

      console.log(
        "[Run2AI] 報告產生完成，活動 ID：",
        currentActivityId
      );
    } catch (error) {
      showRun2AIError(error);
    } finally {
      button.disabled = false;
      button.textContent = "產生 AI 報告";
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

    document.getElementById("run2ai-button")?.remove();
    document.getElementById("run2ai-overlay")?.remove();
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