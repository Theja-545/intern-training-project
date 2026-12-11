(function () {
  const expressionEl = document.getElementById("expression");
  const resultEl = document.getElementById("result");
  const keypadEl = document.getElementById("keypad");
  const opButtons = document.querySelectorAll(".btn-op");

  const OP_SYMBOLS = {
    "+": "+",
    "-": "\u2212",
    "*": "\u00d7",
    "/": "\u00f7"
  };

  const state = {
    currentInput: "0",
    previousValue: null,
    operator: null,
    shouldResetInput: false,
    expressionText: "",
    isError: false
  };

  function formatNumber(num) {
    if (!Number.isFinite(num)) return "Error";
    const rounded = Math.round(num * 1e12) / 1e12;
    if (Math.abs(rounded) >= 1e12 || (Math.abs(rounded) > 0 && Math.abs(rounded) < 1e-9)) {
      return rounded.toExponential(6).replace(/\.?0+e/, "e");
    }
    return String(rounded);
  }

  function compute(a, op, b) {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return b === 0 ? null : a / b;
      default:
        return b;
    }
  }

  function clearAll() {
    state.currentInput = "0";
    state.previousValue = null;
    state.operator = null;
    state.shouldResetInput = false;
    state.expressionText = "";
    state.isError = false;
    render();
  }

  function inputDigit(digit) {
    if (state.isError) {
      clearAll();
    }
    if (state.shouldResetInput) {
      state.currentInput = digit;
      state.shouldResetInput = false;
    } else {
      if (state.currentInput === "0") {
        state.currentInput = digit;
      } else if (state.currentInput.length < 16) {
        state.currentInput += digit;
      }
    }
    render();
  }

  function inputDecimal() {
    if (state.isError) {
      clearAll();
    }
    if (state.shouldResetInput) {
      state.currentInput = "0.";
      state.shouldResetInput = false;
    } else if (!state.currentInput.includes(".")) {
      state.currentInput += ".";
    }
    render();
  }

  function backspace() {
    if (state.isError) {
      clearAll();
      return;
    }
    if (state.shouldResetInput) return;
    if (state.currentInput.length <= 1 || (state.currentInput.length === 2 && state.currentInput.startsWith("-"))) {
      state.currentInput = "0";
    } else {
      state.currentInput = state.currentInput.slice(0, -1);
    }
    render();
  }

  function toggleSign() {
    if (state.isError || state.currentInput === "0") return;
    if (state.currentInput.startsWith("-")) {
      state.currentInput = state.currentInput.slice(1);
    } else {
      state.currentInput = "-" + state.currentInput;
    }
    render();
  }

  function applyPercent() {
    if (state.isError) return;
    const val = parseFloat(state.currentInput);
    if (Number.isNaN(val)) return;
    const nextVal = state.previousValue !== null && state.operator
      ? (state.previousValue * val) / 100
      : val / 100;
    state.currentInput = formatNumber(nextVal);
    render();
  }

  function selectOperator(op) {
    if (state.isError) {
      clearAll();
    }
    const currentVal = parseFloat(state.currentInput);
    if (Number.isNaN(currentVal)) return;

    if (state.operator && !state.shouldResetInput && state.previousValue !== null) {
      const result = compute(state.previousValue, state.operator, currentVal);
      if (result === null) {
        setError("Cannot divide by 0");
        return;
      }
      state.previousValue = result;
      state.currentInput = formatNumber(result);
    } else {
      state.previousValue = currentVal;
    }

    state.operator = op;
    state.shouldResetInput = true;
    state.expressionText = `${formatNumber(state.previousValue)} ${OP_SYMBOLS[op]}`;
    render();
  }

  function evaluate() {
    if (state.isError || state.operator === null || state.previousValue === null) return;
    const currentVal = parseFloat(state.currentInput);
    if (Number.isNaN(currentVal)) return;

    const expr = `${formatNumber(state.previousValue)} ${OP_SYMBOLS[state.operator]} ${formatNumber(currentVal)} =`;
    const result = compute(state.previousValue, state.operator, currentVal);
    if (result === null) {
      setError("Cannot divide by 0", expr);
      return;
    }

    state.expressionText = expr;
    state.currentInput = formatNumber(result);
    state.previousValue = null;
    state.operator = null;
    state.shouldResetInput = true;
    render();
  }

  function setError(message, expr) {
    state.isError = true;
    state.currentInput = message;
    state.previousValue = null;
    state.operator = null;
    state.shouldResetInput = true;
    if (expr !== undefined) {
      state.expressionText = expr;
    }
    render();
  }

  function render() {
    expressionEl.textContent = state.expressionText;
    resultEl.textContent = state.currentInput;
    resultEl.classList.toggle("is-error", state.isError);

    opButtons.forEach((btn) => {
      const isActive = state.operator === btn.dataset.op && state.shouldResetInput && !state.isError;
      btn.classList.toggle("active", isActive);
    });
  }

  keypadEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.digit !== undefined) {
      inputDigit(button.dataset.digit);
      return;
    }
    if (button.dataset.op !== undefined) {
      selectOperator(button.dataset.op);
      return;
    }

    switch (button.dataset.action) {
      case "clear":
        clearAll();
        break;
      case "backspace":
        backspace();
        break;
      case "percent":
        applyPercent();
        break;
      case "toggle-sign":
        toggleSign();
        break;
      case "decimal":
        inputDecimal();
        break;
      case "equals":
        evaluate();
        break;
    }
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key;
    if (key >= "0" && key <= "9") {
      inputDigit(key);
    } else if (key === ".") {
      inputDecimal();
    } else if (key === "+" || key === "-" || key === "*" || key === "/") {
      event.preventDefault();
      selectOperator(key);
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      evaluate();
    } else if (key === "Backspace") {
      backspace();
    } else if (key === "%") {
      applyPercent();
    } else if (key === "Escape" || key.toLowerCase() === "c") {
      clearAll();
    }
  });

  render();
})();
