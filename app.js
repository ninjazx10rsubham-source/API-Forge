(() => {
  const HISTORY_KEY = "apiforge_history_v1";

  const PRESETS = {
    "gh-user": {
      method: "GET",
      url: "https://api.github.com/users/octocat",
      headers: [{ key: "Accept", value: "application/vnd.github+json" }],
      params: [],
      body: ""
    },
    "jp-posts": {
      method: "GET",
      url: "https://jsonplaceholder.typicode.com/posts",
      headers: [],
      params: [{ key: "_limit", value: "5" }],
      body: ""
    },
    "jp-create": {
      method: "POST",
      url: "https://jsonplaceholder.typicode.com/posts",
      headers: [{ key: "Content-Type", value: "application/json" }],
      params: [],
      body: JSON.stringify({ title: "API Forge Test", body: "Created from browser client", userId: 1 }, null, 2)
    }
  };

  let history = loadHistory();

  const els = {
    presetSelect: document.getElementById("presetSelect"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    historyList: document.getElementById("historyList"),
    requestForm: document.getElementById("requestForm"),
    methodSelect: document.getElementById("methodSelect"),
    urlInput: document.getElementById("urlInput"),
    sendBtn: document.getElementById("sendBtn"),
    paramsList: document.getElementById("paramsList"),
    headersList: document.getElementById("headersList"),
    addParamBtn: document.getElementById("addParamBtn"),
    addHeaderBtn: document.getElementById("addHeaderBtn"),
    bodyInput: document.getElementById("bodyInput"),
    prettifyBtn: document.getElementById("prettifyBtn"),
    statusBadge: document.getElementById("statusBadge"),
    timeMetric: document.getElementById("timeMetric"),
    sizeMetric: document.getElementById("sizeMetric"),
    copyResBtn: document.getElementById("copyResBtn"),
    responseOutput: document.getElementById("responseOutput"),
    responseHeaders: document.getElementById("responseHeaders")
  };

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
  }

  function createKvRow(container, key = "", value = "") {
    const row = document.createElement("div");
    row.className = "kv-row";

    const kInput = document.createElement("input");
    kInput.type = "text";
    kInput.placeholder = "Key";
    kInput.value = key;

    const vInput = document.createElement("input");
    vInput.type = "text";
    vInput.placeholder = "Value";
    vInput.value = value;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "remove-kv";
    delBtn.textContent = "×";
    delBtn.addEventListener("click", () => row.remove());

    row.append(kInput, vInput, delBtn);
    container.appendChild(row);
  }

  function readKvList(container) {
    const rows = [...container.querySelectorAll(".kv-row")];
    return rows
      .map((r) => {
        const inputs = r.querySelectorAll("input");
        return { key: inputs[0].value.trim(), value: inputs[1].value.trim() };
      })
      .filter((item) => item.key !== "");
  }

  function applyRequestConfig(cfg) {
    els.methodSelect.value = cfg.method;
    els.urlInput.value = cfg.url;
    els.bodyInput.value = cfg.body || "";

    els.paramsList.innerHTML = "";
    (cfg.params || []).forEach((p) => createKvRow(els.paramsList, p.key, p.value));
    if (!cfg.params || cfg.params.length === 0) createKvRow(els.paramsList);

    els.headersList.innerHTML = "";
    (cfg.headers || []).forEach((h) => createKvRow(els.headersList, h.key, h.value));
    if (!cfg.headers || cfg.headers.length === 0) createKvRow(els.headersList);
  }

  function renderHistory() {
    els.historyList.innerHTML = "";
    if (history.length === 0) {
      const li = document.createElement("li");
      li.className = "muted";
      li.textContent = "No requests sent yet.";
      els.historyList.appendChild(li);
      return;
    }

    history.forEach((item) => {
      const li = document.createElement("li");
      li.className = "history-item";
      li.innerHTML = `
        <div class="history-top">
          <span class="m-${item.method}">${item.method}</span>
          <span>${item.status}</span>
        </div>
        <div class="history-url"></div>
      `;
      li.querySelector(".history-url").textContent = item.url;
      li.addEventListener("click", () => applyRequestConfig(item));
      els.historyList.appendChild(li);
    });
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  async function sendRequest(e) {
    e.preventDefault();
    const method = els.methodSelect.value;
    let urlObj;
    try {
      urlObj = new URL(els.urlInput.value.trim());
    } catch {
      alert("Please enter a valid URL including http:// or https://");
      return;
    }

    const params = readKvList(els.paramsList);
    params.forEach((p) => urlObj.searchParams.set(p.key, p.value));

    const headerPairs = readKvList(els.headersList);
    const headersObj = {};
    headerPairs.forEach((h) => {
      headersObj[h.key] = h.value;
    });

    const options = { method, headers: headersObj };
    const rawBody = els.bodyInput.value.trim();

    if (["POST", "PUT", "PATCH"].includes(method) && rawBody) {
      options.body = rawBody;
      if (!Object.keys(headersObj).some((k) => k.toLowerCase() === "content-type")) {
        headersObj["Content-Type"] = "application/json";
      }
    }

    els.sendBtn.disabled = true;
    els.sendBtn.textContent = "Sending...";
    els.statusBadge.className = "status-pill";
    els.statusBadge.textContent = "Loading...";

    const started = performance.now();
    try {
      const res = await fetch(urlObj.toString(), options);
      const elapsed = Math.round(performance.now() - started);
      const text = await res.text();
      const size = new Blob([text]).size;

      els.statusBadge.textContent = `${res.status} ${res.statusText}`;
      els.statusBadge.className = `status-pill ${res.ok ? "status-ok" : "status-err"}`;
      els.timeMetric.textContent = `${elapsed} ms`;
      els.sizeMetric.textContent = formatBytes(size);

      try {
        const json = JSON.parse(text);
        els.responseOutput.textContent = JSON.stringify(json, null, 2);
      } catch {
        els.responseOutput.textContent = text || "(Empty response body)";
      }

      const resHeaders = [];
      res.headers.forEach((val, key) => resHeaders.push(`${key}: ${val}`));
      els.responseHeaders.textContent = resHeaders.join("\n") || "(No exposed response headers)";

      history.unshift({
        method,
        url: els.urlInput.value.trim(),
        params,
        headers: headerPairs,
        body: els.bodyInput.value,
        status: `${res.status}`
      });
      saveHistory();
      renderHistory();
    } catch (err) {
      const elapsed = Math.round(performance.now() - started);
      els.statusBadge.textContent = "Network / CORS Error";
      els.statusBadge.className = "status-pill status-err";
      els.timeMetric.textContent = `${elapsed} ms`;
      els.sizeMetric.textContent = "0 B";
      els.responseOutput.textContent = `Request failed: ${err.message}\n\nTip: Ensure the target endpoint supports CORS for browser requests.`;
      els.responseHeaders.textContent = "";
    } finally {
      els.sendBtn.disabled = false;
      els.sendBtn.textContent = "Send";
    }
  }

  function setupTabs(btnSelector, contentPrefix) {
    const btns = document.querySelectorAll(btnSelector);
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.reqTab ? `${contentPrefix}${btn.dataset.reqTab}` : btn.dataset.resTab;
        const siblings = document.getElementById(target).parentElement.querySelectorAll(
          btn.dataset.reqTab ? ".tab-content" : ".res-content"
        );
        siblings.forEach((el) => el.classList.remove("active"));
        document.getElementById(target).classList.add("active");
      });
    });
  }

  function bindEvents() {
    setupTabs(".tab-btn", "req-");
    setupTabs(".res-tab-btn", "");

    els.addParamBtn.addEventListener("click", () => createKvRow(els.paramsList));
    els.addHeaderBtn.addEventListener("click", () => createKvRow(els.headersList));

    els.prettifyBtn.addEventListener("click", () => {
      try {
        const parsed = JSON.parse(els.bodyInput.value);
        els.bodyInput.value = JSON.stringify(parsed, null, 2);
      } catch {
        alert("Body is not valid JSON.");
      }
    });

    els.presetSelect.addEventListener("change", () => {
      const preset = PRESETS[els.presetSelect.value];
      if (!preset) return;
      applyRequestConfig(preset);
      els.presetSelect.value = "";
    });

    els.clearHistoryBtn.addEventListener("click", () => {
      history = [];
      saveHistory();
      renderHistory();
    });

    els.copyResBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(els.responseOutput.textContent);
        els.copyResBtn.textContent = "Copied!";
        setTimeout(() => {
          els.copyResBtn.textContent = "Copy";
        }, 1200);
      } catch {
        alert("Copy failed.");
      }
    });

    els.requestForm.addEventListener("submit", sendRequest);
  }

  createKvRow(els.paramsList);
  createKvRow(els.headersList, "Accept", "application/json");
  bindEvents();
  renderHistory();
})();
