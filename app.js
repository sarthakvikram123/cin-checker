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
    "L17110MH1973PLC019786",
    "U62011UW2026PTC123456",
    "  u72900ka2016ptc281055  ",
    "U72900MH2O16PTC281055",
    "L17110XX1973PLC019786",
    "AAA-1234",
    "AAA1234",
    "U72900MH2028PTC281055",
    "L17110MH1973PTC000000"
  ].join("\n");

  function addText(parent, tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function renderDetails(parent, fields) {
    const details = document.createElement("dl");
    details.className = "details";
    const labels = {
      kind: "Identifier type", listingStatus: "Listing status", industryCode: "Industry code",
      rocCode: "ROC code", stateName: "State / registrar", incorporationYear: "Incorporation year",
      companyType: "Company type code", companyTypeName: "Company type", prefix: "LLP prefix",
      registrationNumber: "Registration number"
    };
    Object.keys(fields).forEach(function (key) {
      if (key === "identifier") return;
      const wrapper = document.createElement("div");
      wrapper.className = "detail";
      addText(wrapper, "dt", "", labels[key] || key);
      addText(wrapper, "dd", "", String(fields[key]));
      details.appendChild(wrapper);
    });
    parent.appendChild(details);
  }

  function renderResult(lineNumber, original, result) {
    const item = document.createElement("li");
    item.className = "result-card";
    const top = document.createElement("div");
    top.className = "result-topline";
    addText(top, "span", "line-number", String(lineNumber));
    const main = document.createElement("div");
    main.className = "result-main";
    addText(main, "p", "identifier", original.trim() || "(blank line)");
    const hasWarnings = result.warnings && result.warnings.length > 0;
    const statusText = result.valid ? (hasWarnings ? "Valid · warning" : "Valid") : "Invalid";
    const statusClass = result.valid ? (hasWarnings ? "status status-warning" : "status status-valid") : "status status-invalid";
    addText(main, "span", statusClass, statusText);
    top.appendChild(main);
    item.appendChild(top);

    if (result.valid && result.fields) {
      const fields = Object.assign({ kind: result.kind }, result.fields);
      renderDetails(item, fields);
    }
    if (result.errors.length) {
      const messages = document.createElement("ul");
      messages.className = "messages";
      result.errors.forEach(function (message) { addText(messages, "li", "error-message", message); });
      item.appendChild(messages);
    }
    if (hasWarnings) {
      const messages = document.createElement("ul");
      messages.className = "messages";
      result.warnings.forEach(function (message) { addText(messages, "li", "warning-message", message); });
      item.appendChild(messages);
    }
    return item;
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
    const fragment = document.createDocumentFragment();
    lines.forEach(function (line) {
      const result = window.parseIdentifier(line.value);
      if (result.valid) valid += 1;
      else invalid += 1;
      if (result.warnings && result.warnings.length) warnings += 1;
      fragment.appendChild(renderResult(line.number, line.value, result));
    });

    resultList.replaceChildren(fragment);
    validCount.textContent = String(valid);
    invalidCount.textContent = String(invalid);
    warningCount.textContent = String(warnings);
    resultCount.textContent = lines.length.toLocaleString() + (lines.length === 1 ? " identifier" : " identifiers");
    emptyMessage.hidden = true;
    resultsSection.hidden = false;
  }

  checkButton.addEventListener("click", check);
  sampleButton.addEventListener("click", function () {
    textarea.value = SAMPLE;
    check();
  });
  clearButton.addEventListener("click", function () {
    textarea.value = "";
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
