const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = {
  page: "home",
  step: 1,
  file: null,
  objectUrl: null,
  stream: null,
  recorder: null,
  recordingChunks: [],
  recordingStartedAt: 0,
  timer: null,
  currentJobId: null,
  currentSegments: [],
  currentReceipt: null,
  receipts: [],
  apiConfigured: false,
  draftSource: "iris",
};

const DB_NAME = "signback-local-workspace";
const DB_VERSION = 1;
let dbPromise;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("receipts")) {
        database.createObjectStore("receipts", { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

async function dbAll() {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const request = database.transaction("receipts", "readonly").objectStore("receipts").getAll();
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.createdAt - a.createdAt));
    request.onerror = () => reject(request.error);
  });
}

async function dbPut(receipt) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const request = database.transaction("receipts", "readwrite").objectStore("receipts").put(receipt);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function dbDelete(id) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const request = database.transaction("receipts", "readwrite").objectStore("receipts").delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatDate(timestamp, includeTime = false) {
  const date = new Date(timestamp);
  const options = includeTime
    ? { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
    : { month: "short", day: "numeric" };
  return date.toLocaleString(undefined, options);
}

function prettyTime(seconds) {
  if (seconds === undefined || seconds === null || Number.isNaN(Number(seconds))) return "";
  const value = Number(seconds);
  const minutes = Math.floor(value / 60);
  const remaining = Math.floor(value % 60);
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function toast(message, kind = "") {
  const item = document.createElement("div");
  item.className = `toast ${kind}`.trim();
  item.textContent = message;
  $("#toast-region").append(item);
  window.setTimeout(() => item.remove(), 4300);
}

function setApiStatus(configured) {
  state.apiConfigured = configured;
  const element = $("#api-status");
  element.classList.toggle("connected", configured);
  $("span", element).textContent = configured ? "IRIS 5 connected" : "Preview mode · manual draft";
  element.title = configured
    ? "The server has an IRIS API key configured."
    : "Configure SIGN_SPEAK_API_KEY on the local server to translate a clip.";
}

async function loadApiStatus() {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    const status = await response.json();
    setApiStatus(Boolean(status.api_configured));
  } catch {
    setApiStatus(false);
  }
}

function showPage(page) {
  state.page = page;
  const visiblePage = page === "update" ? "update" : page === "detail" ? "receipt-detail" : page;
  $$(".page").forEach((section) => {
    const isActive = section.id === `${visiblePage}-page`;
    section.hidden = !isActive;
    section.classList.toggle("active", isActive);
  });
  $$(".nav-item").forEach((button) => {
    const isActive = button.dataset.page === page || (page === "detail" && button.dataset.page === "receipts");
    button.classList.toggle("is-active", isActive);
    if (isActive) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const labels = { home: "Home", receipts: "Team receipts", search: "Search", drafts: "My updates", update: "New update", detail: "Receipt" };
  $("#current-page-label").textContent = labels[page] || "Home";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setStep(step) {
  state.step = step;
  $("#record-panel").hidden = step !== 1;
  $("#review-panel").hidden = step !== 2;
  $("#share-panel").hidden = step !== 3;
  $$("[data-step-indicator]").forEach((element) => {
    const number = Number(element.dataset.stepIndicator);
    element.classList.toggle("is-current", number === step);
    element.classList.toggle("is-done", number < step);
  });
  if (step === 2) $("#flow-title").textContent = "Check the meaning.";
  else if (step === 3) $("#flow-title").textContent = "Ready when you are.";
  else $("#flow-title").textContent = "Let’s share an update.";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function clearClip() {
  if (state.stream) {
    state.stream.getTracks().forEach((track) => track.stop());
    state.stream = null;
  }
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = null;
  state.file = null;
  $("#camera-preview").hidden = true;
  $("#clip-preview").hidden = true;
  $("#record-placeholder").hidden = false;
  $("#record-button").hidden = false;
  $("#record-button").disabled = true;
  $("#stop-recording").hidden = true;
  $("#translate-button").disabled = true;
  $("#manual-draft-button").disabled = true;
  $("#video-meta").textContent = "No clip selected";
  $("#stage-caption-text").textContent = "This clip stays private until you approve it.";
  $("#video-file").value = "";
}

function selectClip(file) {
  if (!file) return;
  if (!file.type.startsWith("video/")) {
    toast("Please choose a video file.", "error");
    return;
  }
  if (file.size > 100 * 1024 * 1024) {
    toast("Choose a video smaller than 100 MB.", "error");
    return;
  }
  if (state.stream) {
    state.stream.getTracks().forEach((track) => track.stop());
    state.stream = null;
  }
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.file = file;
  state.objectUrl = URL.createObjectURL(file);
  $("#camera-preview").hidden = true;
  $("#clip-preview").src = state.objectUrl;
  $("#clip-preview").hidden = false;
  $("#record-placeholder").hidden = true;
  $("#record-button").hidden = true;
  $("#stop-recording").hidden = true;
  $("#translate-button").disabled = false;
  $("#manual-draft-button").disabled = false;
  $("#video-meta").textContent = `${file.name} · ${formatBytes(file.size)}`;
  $("#stage-caption-text").textContent = "Your signed clip is ready for a private draft.";
  $("#clip-preview").onloadedmetadata = () => {
    const duration = $("#clip-preview").duration;
    if (Number.isFinite(duration)) $("#video-meta").textContent = `${file.name} · ${formatDuration(duration)} · ${formatBytes(file.size)}`;
  };
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDuration(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

async function enableCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    toast("Camera recording needs a secure browser context. Upload a video instead.", "error");
    return;
  }
  try {
    if (state.stream) state.stream.getTracks().forEach((track) => track.stop());
    state.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    $("#camera-preview").srcObject = state.stream;
    $("#camera-preview").hidden = false;
    $("#clip-preview").hidden = true;
    $("#record-placeholder").hidden = true;
    $("#record-button").hidden = false;
    $("#record-button").disabled = false;
    $("#translate-button").disabled = true;
    $("#video-meta").textContent = "Camera ready · private preview";
    $("#stage-caption-text").textContent = "Check that your face and hands stay in frame.";
  } catch (error) {
    const message = error.name === "NotAllowedError" ? "Camera access was blocked. You can upload a video instead." : "We couldn’t open the camera. Try uploading a video.";
    toast(message, "error");
  }
}

function bestVideoMime() {
  const options = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];
  return options.find((type) => window.MediaRecorder?.isTypeSupported(type)) || "";
}

function startRecording() {
  if (!state.stream || !window.MediaRecorder) {
    toast("Recording isn’t available in this browser. Upload a clip instead.", "error");
    return;
  }
  const mimeType = bestVideoMime();
  try {
    state.recordingChunks = [];
    state.recorder = new MediaRecorder(state.stream, mimeType ? { mimeType } : undefined);
    state.recorder.ondataavailable = (event) => {
      if (event.data?.size) state.recordingChunks.push(event.data);
    };
    state.recorder.onstop = () => {
      const type = state.recorder.mimeType || mimeType || "video/webm";
      const extension = type.includes("mp4") ? "mp4" : "webm";
      const blob = new Blob(state.recordingChunks, { type });
      const clip = new File([blob], `signback-update-${Date.now()}.${extension}`, { type });
      state.stream?.getTracks().forEach((track) => track.stop());
      state.stream = null;
      selectClip(clip);
      $("#recording-indicator").hidden = true;
      $("#record-button").hidden = true;
      $("#stop-recording").hidden = true;
      $("#stage-caption-text").textContent = "Recording complete. Review the video before translating.";
    };
    state.recorder.start(500);
    state.recordingStartedAt = Date.now();
    $("#camera-preview").hidden = false;
    $("#record-placeholder").hidden = true;
    $("#record-button").hidden = true;
    $("#stop-recording").hidden = false;
    $("#recording-indicator").hidden = false;
    state.timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - state.recordingStartedAt) / 1000);
      $("#record-timer").textContent = formatDuration(elapsed);
    }, 250);
  } catch {
    toast("We couldn’t start recording. Upload a video instead.", "error");
  }
}

function stopRecording() {
  if (state.timer) window.clearInterval(state.timer);
  state.timer = null;
  if (state.recorder && state.recorder.state !== "inactive") state.recorder.stop();
}

async function translateClip() {
  if (!state.file) return;
  if (!state.apiConfigured) {
    toast("Connect your Sign-Speak key on the server to translate a clip.", "error");
    return;
  }
  $("#translate-button").disabled = true;
  $("#translation-progress").hidden = false;
  $("#progress-title").textContent = "Preparing your signed update…";
  $("#progress-copy").textContent = "The browser keeps your original. A temporary copy is sent to IRIS 5 for a draft.";
  try {
    const form = new FormData();
    form.append("file", state.file, state.file.name);
    form.append("model", "iris.5.glance");
    form.append("hint", $("#context-hint").value.trim());
    const response = await fetch("/api/translations", { method: "POST", body: form });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Could not start translation.");
    state.currentJobId = body.id;
    const result = await waitForTranslation(body.id);
    state.currentSegments = Array.isArray(result.segments) ? result.segments : [];
    state.draftSource = "iris";
    $(".draft-pill").innerHTML = '<span>✳</span> AI DRAFT · IRIS 5';
    $(".review-intro").textContent = "This is a draft of your update. Edit anything that doesn’t sound right.";
    $("#translation-editor").value = result.text || "";
    $("#char-count").textContent = `${(result.text || "").length} characters`;
    $("#source-file-name").textContent = state.file.name;
    $("#source-file-duration").textContent = `IRIS 5 · ${result.model || "iris.5.glance"}`;
    $("#review-video").src = state.objectUrl;
    renderSegments(state.currentSegments);
    updateEditorControls();
    $("#translation-progress").hidden = true;
    setStep(2);
  } catch (error) {
    $("#translation-progress").hidden = true;
    $("#translate-button").disabled = false;
    toast(error.message || "IRIS 5 could not translate this clip.", "error");
  }
}

async function waitForTranslation(jobId) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 260000) {
    const response = await fetch(`/api/translations/${encodeURIComponent(jobId)}`, { cache: "no-store" });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Could not check the translation.");
    if (body.status === "error") throw new Error(body.error || "Translation failed.");
    if (body.status === "completed") return body.result || {};
    $("#progress-title").textContent = body.message || "IRIS 5 is working…";
    await new Promise((resolve) => window.setTimeout(resolve, 1700));
  }
  throw new Error("This is taking longer than expected. Try a shorter clip.");
}

function renderSegments(segments) {
  const container = $("#segment-review");
  const usable = segments.filter((segment) => segment.text);
  container.replaceChildren();
  if (!usable.length) {
    container.hidden = true;
    return;
  }
  usable.slice(0, 12).forEach((segment) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "segment-chip";
    const time = document.createElement("span");
    time.textContent = prettyTime(segment.start);
    const phrase = document.createElement("span");
    phrase.textContent = segment.text.length > 46 ? `${segment.text.slice(0, 43)}…` : segment.text;
    chip.append(time, phrase);
    chip.addEventListener("click", () => {
      const video = $("#review-video");
      if (segment.start !== null && segment.start !== undefined && Number.isFinite(Number(segment.start))) {
        video.currentTime = Number(segment.start);
        video.play().catch(() => {});
      }
    });
    container.append(chip);
  });
  container.hidden = false;
  const confidenceSegments = usable.filter((segment) => Number.isFinite(Number(segment.confidence)));
  $("#review-cue").hidden = confidenceSegments.length === 0;
}

function updateEditorControls() {
  const value = $("#translation-editor").value.trim();
  $("#go-to-share").disabled = value.length === 0;
  $("#char-count").textContent = `${$("#translation-editor").value.length} characters`;
}

function previewShare() {
  const text = $("#translation-editor").value.trim();
  if (!text) return;
  $("#share-preview-text").textContent = text;
  $("#share-type-tag").textContent = $("#update-type").value.toUpperCase();
  setStep(3);
}

function startManualDraft() {
  if (!state.file) return;
  state.draftSource = "manual";
  state.currentSegments = [];
  $("#translation-editor").value = "";
  $("#source-file-name").textContent = state.file.name;
  $("#source-file-duration").textContent = "Your own English draft · no API processing";
  $("#review-video").src = state.objectUrl;
  $("#segment-review").hidden = true;
  $("#review-cue").hidden = true;
  $(".draft-pill").textContent = "YOUR DRAFT · NO AI";
  $(".review-intro").textContent = "Write the meaning of your signed update in English. Review it before saving the receipt.";
  updateEditorControls();
  setStep(2);
  $("#translation-editor").focus();
}

async function exploreDemo() {
  const sample = {
    id: "signback-sample-receipt",
    type: "Decision",
    context: "Mobile onboarding · example",
    approvedText: "We will move the onboarding review to Thursday so the team can include the latest accessibility feedback. Please send any blockers by Wednesday afternoon.",
    sourceName: "Example receipt · no source video",
    sourceBlob: null,
    createdAt: Date.now(),
    clarification: [{ from: "Jordan", question: "Does Thursday include the revised captions?", reply: "Yes. The revised captions are included in Thursday's review.", createdAt: Date.now() }],
    action: "Review the updated onboarding flow on Thursday.",
    segments: [], model: "sample", approvedBy: "Example signer", sample: true,
  };
  try {
    await dbPut(sample);
    state.receipts = await dbAll();
    updateReceiptCount();
    renderReceiptCollections();
    await openReceipt(sample.id);
    toast("Sample receipt opened. Try search and clarification next.", "success");
  } catch {
    toast("Browser storage is unavailable for this preview.", "error");
  }
}

async function publishReceipt() {
  const approvedText = $("#translation-editor").value.trim();
  if (!approvedText || !state.file) return;
  const receipt = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: $("#update-type").value,
    context: $("#context-hint").value.trim(),
    approvedText,
    sourceName: state.file.name,
    sourceBlob: state.file,
    createdAt: Date.now(),
    clarification: [],
    action: "",
    segments: state.currentSegments,
    model: state.draftSource === "iris" ? "iris.5.glance" : "manual",
    approvedBy: "You",
  };
  $("#publish-receipt").disabled = true;
  $("#publish-receipt").innerHTML = "Saving receipt…";
  try {
    await dbPut(receipt);
    state.currentReceipt = receipt;
    state.receipts = await dbAll();
    updateReceiptCount();
    openReceipt(receipt.id);
    toast("Your approved update is saved in this browser.", "success");
    clearFlowAfterPublish();
  } catch {
    toast("Could not save this receipt in the browser. Check available storage and try again.", "error");
  } finally {
    $("#publish-receipt").disabled = false;
    $("#publish-receipt").innerHTML = 'Approve & save <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4L16 6"/></svg>';
  }
}

function clearFlowAfterPublish() {
  $("#translation-progress").hidden = true;
  $("#translate-button").disabled = false;
}

async function openReceipt(id) {
  const receipt = state.receipts.find((item) => item.id === id) || await findReceipt(id);
  if (!receipt) return;
  state.currentReceipt = receipt;
  $("#detail-title").textContent = receipt.context || `${receipt.type} from you`;
  $("#detail-type").textContent = receipt.type.toUpperCase();
  $("#detail-meta").textContent = `${formatDate(receipt.createdAt, true)} · ${receipt.sample ? "Example receipt" : `Approved by ${receipt.approvedBy || "You"}`}`;
  $("#detail-date").textContent = formatDate(receipt.createdAt, true);
  $("#detail-kind").textContent = receipt.type;
  $("#detail-approved-by").textContent = receipt.approvedBy || "You";
  $("#detail-approved-text").previousElementSibling.textContent = receipt.sample ? "EXAMPLE ENGLISH" : receipt.model === "manual" ? "YOUR APPROVED ENGLISH" : "APPROVED ENGLISH";
  $("#detail-approved-text").textContent = receipt.approvedText;
  const hasVideo = receipt.sourceBlob instanceof Blob;
  $("#detail-video").hidden = !hasVideo;
  $("#detail-no-video").hidden = hasVideo;
  $("#detail-no-video p").textContent = receipt.sample ? "This example shows the receipt flow. No ASL video is attached." : "Source video was not saved with this receipt.";
  if (hasVideo) {
    if (state.detailObjectUrl) URL.revokeObjectURL(state.detailObjectUrl);
    state.detailObjectUrl = URL.createObjectURL(receipt.sourceBlob);
    $("#detail-video").src = state.detailObjectUrl;
  }
  $("#decision-card").hidden = !receipt.action;
  if (receipt.action) $("#detail-action-text").textContent = receipt.action;
  renderClarification(receipt);
  $("#detail-status-badge").textContent = receipt.sample ? "Example receipt" : receipt.clarification?.length ? (receipt.clarification.at(-1).reply ? "Loop closed" : "Clarification open") : "Approved by signer";
  $("#detail-status-badge").className = `status-badge ${receipt.clarification?.length && !receipt.clarification.at(-1).reply ? "open" : ""}`.trim();
  showPage("detail");
}

async function findReceipt(id) {
  state.receipts = await dbAll();
  return state.receipts.find((item) => item.id === id);
}

async function loadReceipts() {
  try {
    state.receipts = await dbAll();
  } catch {
    state.receipts = [];
    toast("Browser storage is unavailable. Receipts may not persist in this browser.", "error");
  }
  updateReceiptCount();
  renderReceiptCollections();
}

function updateReceiptCount() {
  $("#receipt-count").textContent = state.receipts.length;
  $("#receipt-total").textContent = `${state.receipts.length} ${state.receipts.length === 1 ? "receipt" : "receipts"}`;
}

function receiptCard(receipt, compact = false) {
  const open = receipt.clarification?.length ? receipt.clarification.at(-1) : null;
  const status = receipt.sample ? '<span class="clarify-pill resolved">Example</span>' : open ? (open.reply ? '<span class="clarify-pill resolved">Answered</span>' : '<span class="clarify-pill">Question open</span>') : "";
  return `<article class="receipt-card" role="button" tabindex="0" data-receipt-id="${escapeHtml(receipt.id)}" aria-label="Open ${escapeHtml(receipt.type)} receipt from ${escapeHtml(formatDate(receipt.createdAt))}">
    <span class="receipt-type-icon">${receipt.type === "Decision" ? "◆" : "✳"}</span>
    <div class="receipt-card-body"><div class="receipt-card-top"><strong>${escapeHtml(receipt.context || `${receipt.type} from you`)}</strong><small>${escapeHtml(formatDate(receipt.createdAt))}</small></div>
    <p>${escapeHtml(receipt.approvedText)}</p><div class="receipt-card-bottom"><span class="kind-pill">${escapeHtml(receipt.type)}</span>${status}</div></div>
    ${compact ? '<span class="receipt-open-arrow" aria-hidden="true">↗</span>' : ""}</article>`;
}

function emptyReceipts() {
  return `<div class="empty-receipts"><span class="empty-icon">✳</span><span><strong>Your team memory starts with you.</strong><p>Approved updates will appear here, connected to the signed source.</p></span></div>`;
}

function renderReceiptCollections() {
  const recent = $("#recent-receipts");
  const all = $("#all-receipts");
  if (!recent || !all) return;
  recent.innerHTML = state.receipts.length
    ? state.receipts.slice(0, 2).map((receipt) => receiptCard(receipt, true)).join("")
    : emptyReceipts();
  renderAllReceipts($("#receipt-filter").value);
  renderSearchResults($("#global-search").value);
}

function renderAllReceipts(query = "") {
  const target = $("#all-receipts");
  if (!target) return;
  const normalized = query.trim().toLowerCase();
  const matches = state.receipts.filter((receipt) => `${receipt.context} ${receipt.type} ${receipt.approvedText}`.toLowerCase().includes(normalized));
  $("#receipt-total").textContent = `${matches.length} ${matches.length === 1 ? "receipt" : "receipts"}`;
  target.innerHTML = matches.length ? matches.map((receipt) => receiptCard(receipt, true)).join("") : emptyReceipts();
}

function renderSearchResults(query = "") {
  const target = $("#search-results");
  if (!target) return;
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    target.innerHTML = `<div class="empty-receipts"><span class="empty-icon">⌕</span><span><strong>Search a phrase or project.</strong><p>SignBack searches your signer-approved team receipts in this browser.</p></span></div>`;
    return;
  }
  const matches = state.receipts.filter((receipt) => `${receipt.context} ${receipt.type} ${receipt.approvedText}`.toLowerCase().includes(normalized));
  target.innerHTML = matches.length ? matches.map((receipt) => receiptCard(receipt, true)).join("") : `<div class="empty-receipts"><span class="empty-icon">⌕</span><span><strong>No receipts found.</strong><p>Try another word or project name.</p></span></div>`;
}

function renderClarification(receipt) {
  const thread = $("#clarification-thread");
  const messages = receipt.clarification || [];
  thread.innerHTML = messages.length
    ? messages.map((message) => `<div class="thread-message thread-question"><strong>${escapeHtml(message.from || "Jordan")} · asked for clarification</strong>${escapeHtml(message.question)}</div>${message.reply ? `<div class="thread-message thread-reply"><strong>${escapeHtml(receipt.approvedBy || "You")} · signer reply</strong>${escapeHtml(message.reply)}</div>` : ""}`).join("")
    : '<div class="clarification-empty">No open questions. Teammates can ask for clarification here.</div>';
  const last = messages.at(-1);
  const status = $("#clarification-status");
  status.textContent = last ? (last.reply ? "Answered" : "Open question") : "No questions yet";
  status.classList.toggle("resolved", !last || Boolean(last.reply));
  const form = $("#clarification-form");
  const input = $("#clarification-input");
  const button = $("button", form);
  if (last && !last.reply) {
    input.placeholder = "Reply as the signer to resolve this question…";
    button.textContent = "Reply & resolve";
    form.dataset.mode = "reply";
  } else {
    input.placeholder = "Ask a question about this update…";
    button.innerHTML = 'Send question <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-6-6 6 6-6 6"/></svg>';
    form.dataset.mode = "question";
  }
}

async function submitClarification(event) {
  event.preventDefault();
  const receipt = state.currentReceipt;
  const value = $("#clarification-input").value.trim();
  if (!receipt || !value) return;
  receipt.clarification ||= [];
  if ($("#clarification-form").dataset.mode === "reply") {
    receipt.clarification.at(-1).reply = value;
  } else {
    receipt.clarification.push({ from: "Jordan", question: value, reply: "", createdAt: Date.now() });
  }
  try {
    await dbPut(receipt);
    state.currentReceipt = receipt;
    state.receipts = await dbAll();
    updateReceiptCount();
    renderClarification(receipt);
    renderReceiptCollections();
    $("#clarification-input").value = "";
    toast(receipt.clarification.at(-1).reply ? "Clarification answered. The loop is closed." : "Question added to the receipt.", "success");
  } catch {
    toast("Could not save this clarification in browser storage.", "error");
  }
}

async function deleteCurrentReceipt() {
  const receipt = state.currentReceipt;
  if (!receipt) return;
  if (!window.confirm("Delete this receipt and its saved source video from this browser?")) return;
  try {
    await dbDelete(receipt.id);
    state.currentReceipt = null;
    state.receipts = await dbAll();
    updateReceiptCount();
    renderReceiptCollections();
    showPage("receipts");
    toast("Receipt deleted from this browser.", "success");
  } catch {
    toast("Could not delete this receipt.", "error");
  }
}

function startNewUpdate() {
  clearClip();
  $("#translation-editor").value = "";
  $("#context-hint").value = "";
  $("#segment-review").hidden = true;
  $("#review-cue").hidden = true;
  $(".draft-pill").innerHTML = '<span>✳</span> AI DRAFT · IRIS 5';
  $(".review-intro").textContent = "This is a draft of your update. Edit anything that doesn’t sound right.";
  state.draftSource = "iris";
  $("#update-type").value = "Update";
  setStep(1);
  showPage("update");
}

function bindEvents() {
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.page)));
  $$('[data-page="receipts"], .text-button[data-page]').forEach((button) => button.addEventListener("click", () => showPage(button.dataset.page)));
  ["#new-update-button", "#hero-start-button", "#receipts-new-button", "#drafts-new-button", "#drafts-start-button"].forEach((selector) => $(selector).addEventListener("click", startNewUpdate));
  $("#enable-camera").addEventListener("click", enableCamera);
  $("#choose-video").addEventListener("click", () => $("#video-file").click());
  $("#video-file").addEventListener("change", (event) => selectClip(event.target.files?.[0]));
  $("#record-button").addEventListener("click", startRecording);
  $("#stop-recording").addEventListener("click", stopRecording);
  $("#translate-button").addEventListener("click", translateClip);
  $("#manual-draft-button").addEventListener("click", startManualDraft);
  $("#explore-demo").addEventListener("click", exploreDemo);
  $("#translation-editor").addEventListener("input", updateEditorControls);
  $("#go-to-share").addEventListener("click", previewShare);
  $("#back-to-record").addEventListener("click", () => setStep(1));
  $("#back-to-review").addEventListener("click", () => setStep(2));
  $("#publish-receipt").addEventListener("click", publishReceipt);
  $("#play-source").addEventListener("click", () => $("#review-video").play().catch(() => {}));
  $("#receipt-filter").addEventListener("input", (event) => renderAllReceipts(event.target.value));
  $("#global-search").addEventListener("input", (event) => renderSearchResults(event.target.value));
  $("#clarification-form").addEventListener("submit", submitClarification);
  $("#delete-receipt").addEventListener("click", deleteCurrentReceipt);
  $("#receipt-back").addEventListener("click", () => showPage("receipts"));
  $("#privacy-details").addEventListener("click", showPrivacyToast);
  const dialog = $("#help-dialog");
  $("#help-button").addEventListener("click", () => dialog.showModal());
  $("#close-help").addEventListener("click", () => dialog.close());
  $("#help-done").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  $("#back-home").addEventListener("click", () => showPage("home"));
  document.addEventListener("click", (event) => {
    const card = event.target.closest("[data-receipt-id]");
    if (card) openReceipt(card.dataset.receiptId);
  });
  document.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-receipt-id]");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openReceipt(card.dataset.receiptId);
    }
    if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      startNewUpdate();
    }
    if (event.key === "Escape" && $("#help-dialog").open) $("#help-dialog").close();
  });
  window.addEventListener("beforeunload", () => {
    if (state.stream) state.stream.getTracks().forEach((track) => track.stop());
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    if (state.detailObjectUrl) URL.revokeObjectURL(state.detailObjectUrl);
  });
}

function showPrivacyToast() {
  toast("This local prototype stores approved receipts and saved source clips in this browser only. Temporary API files are deleted after processing.");
}

async function init() {
  bindEvents();
  loadApiStatus();
  await loadReceipts();
  updateEditorControls();
}

init();
