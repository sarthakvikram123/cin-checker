(function () {
  const textarea = document.getElementById("identifiers");
  const checkButton = document.getElementById("check-button");
  const sampleButton = document.getElementById("sample-button");
  const clearButton = document.getElementById("clear-button");
  const emptyMessage = document.getElementById("empty-message");
  const resultsSection = document.getElementById("results-section");
  const resultList = document.getElementById("result-list");
  const resultCount = document.getElementById("result-count");
  const validCount = document.getElementById("valid-count");
  const invalidCount = document.getElementById("invalid-count");
  const warningCount = document.getElementById("warning-count");
  const SAMPLE = [
    "L17110MH1973PLC019786", "U62011UW2026PTC123456", "  u72900ka2016ptc281055  ",
    "U72900MH2O16PTC281055", "L17110XX1973PLC019786", "AAA-1234", "AAA1234",
    "U72900MH2028PTC281055", "L17110MH1973PTC000000", "L17110MH1973PLC019786"
  ].join("\n");
  let currentRows = [];
  let activeFilter = "all";

  function addText(parent, tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function renderDetails(parent, fields) {
    const disclosure = document.createElement("details");
    disclosure.className = "result-details";
    addText(disclosure, "summary", "details-toggle", "Details");
    const list = document.createElement("dl");
    list.className = "details-grid";
    const labels = {
      kind: "Identifier type", listingStatus: "Listing status", industryCode: "Industry code",
      rocCode: "ROC code", stateName: "State / registrar", incorporationYear: "Incorporation year",
      companyType: "Company type code", companyTypeName: "Company type", prefix: "LLP prefix",
      registrationNumber: "Registration number"
    };
    Object.keys(fields).forEach(function (key) {
      if (key === "identifier" || key === "stateName" || key === "companyTypeName" || key === "listingStatus" || key === "incorporationYear") return;
      const wrapper = document.createElement("div");
      wrapper.className = "detail";
      addText(wrapper, "dt", "", labels[key] || key);
      addText(wrapper, "dd", "", String(fields[key]));
      list.appendChild(wrapper);
    });
    disclosure.appendChild(list);
    parent.appendChild(disclosure);
  }

  function renderResult(row) {
    const item = document.createElement("li");
    item.className = "result-card";
    const top = document.createElement("div");
    top.className = "result-topline";
    addText(top, "span", "line-number", String(row.number));
    const main = document.createElement("div");
    main.className = "result-main";

    const hasWarnings = row.warnings.length > 0;
    const status = row.duplicate ? "Duplicate" : row.result.valid ? (hasWarnings ? "Valid · warning" : "Valid") : "Invalid";
    const statusClass = row.duplicate || (row.result.valid && hasWarnings)
      ? "status status-warning"
      : row.result.valid ? "status status-valid" : "status status-invalid";
    addText(main, "span", statusClass, status);
    addText(main, "p", "identifier", row.original.trim());

    if (row.result.valid && row.result.fields) {
      const fields = row.result.fields;
      const summaryText = row.result.kind === "LLP"
        ? "Limited liability partnership"
        : [fields.companyTypeName, fields.listingStatus.charAt(0).toUpperCase() + fields.listingStatus.slice(1), fields.stateName, fields.incorporationYear].join(" · ");
      addText(main, "p", "result-summary", summaryText);
      renderDetails(main, Object.assign({ kind: row.result.kind }, fields));
    }

    top.appendChild(main);
    item.appendChild(top);
    const messages = row.result.errors.map(function (message) { return { text: message, className: "error-message" }; });
    row.warnings.forEach(function (message) { messages.push({ text: message, className: "warning-message" }); });
    if (row.duplicate) messages.push({ text: "Duplicate of line " + row.duplicateOf + ".", className: "warning-message" });
    if (messages.length) {
      const list = document.createElement("ul");
      list.className = "messages";
      messages.forEach(function (message) { addText(list, "li", message.className, message.text); });
      item.appendChild(list);
    }
    row.element = item;
    row.hasWarning = hasWarnings || row.duplicate;
    return item;
  }

  function applyFilter(filter) {
    activeFilter = filter;
    const visible = currentRows.filter(function (row) {
      if (filter === "invalid") return !row.result.valid;
      if (filter === "warnings") return row.hasWarning;
      return true;
    });
    const fragment = document.createDocumentFragment();
    visible.forEach(function (row) { fragment.appendChild(row.element); });
    resultList.replaceChildren(fragment);
    document.querySelectorAll(".filter-button").forEach(function (button) {
      const selected = button.dataset.filter === filter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    resultCount.textContent = visible.length.toLocaleString() + (visible.length === 1 ? " result" : " results");
  }

  function makeFilters() {
    let filterBar = document.getElementById("result-filters");
    if (filterBar) return filterBar;
    filterBar = document.createElement("div");
    filterBar.id = "result-filters";
    filterBar.className = "result-filters";
    filterBar.setAttribute("aria-label", "Filter results");
    [["all", "All"], ["invalid", "Invalid"], ["warnings", "Warnings"]].forEach(function (entry) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-button";
      button.dataset.filter = entry[0];
      button.textContent = entry[1];
      button.addEventListener("click", function () { applyFilter(entry[0]); });
      filterBar.appendChild(button);
    });
    resultList.parentNode.insertBefore(filterBar, resultList);
    return filterBar;
  }

  function check() {
    const rawLines = textarea.value.split(/\r?\n/);
    const lines = [];
    rawLines.forEach(function (value, index) {
      if (value.trim()) lines.push({ value: value, number: index + 1 });
    });
    if (lines.length === 0) {
      resultList.replaceChildren();
      resultsSection.hidden = true;
      emptyMessage.hidden = false;
      emptyMessage.textContent = "Enter or paste at least one CIN or LLPIN above, one per line, then select Check.";
      textarea.focus();
      return;
    }

    let valid = 0;
    let invalid = 0;
    let warnings = 0;
    const seen = new Map();
    currentRows = lines.map(function (line) {
      const result = window.parseIdentifier(line.value);
      const normalized = line.value.trim().toUpperCase();
      const duplicateOf = seen.get(normalized) || null;
      if (!duplicateOf) seen.set(normalized, line.number);
      const row = { number: line.number, original: line.value, result: result, duplicate: Boolean(duplicateOf), duplicateOf: duplicateOf, warnings: (result.warnings || []).slice() };
      if (result.valid) valid += 1;
      else invalid += 1;
      if (row.warnings.length || row.duplicate) warnings += 1;
      renderResult(row);
      return row;
    });

    validCount.textContent = String(valid);
    invalidCount.textContent = String(invalid);
    warningCount.textContent = String(warnings);
    makeFilters();
    emptyMessage.hidden = true;
    resultsSection.hidden = false;
    applyFilter("all");
  }

  checkButton.addEventListener("click", check);
  sampleButton.addEventListener("click", function () { textarea.value = SAMPLE; check(); });
  clearButton.addEventListener("click", function () {
    textarea.value = "";
    currentRows = [];
    resultList.replaceChildren();
    resultsSection.hidden = true;
    emptyMessage.hidden = false;
    emptyMessage.textContent = "Paste an identifier above, then select Check.";
    textarea.focus();
  });
  textarea.addEventListener("keydown", function (event) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") check();
  });
})();
