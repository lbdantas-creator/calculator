
const display = document.querySelector("#display");
const expressionDisplay = document.querySelector("#expression");
const buttons = document.querySelector(".buttons");
const decimalButton = document.querySelector('[data-action="decimal"]');

// Basic mathematical operations
function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    if (b === 0) return null;
    return a / b;
}

function power(a, b) {
    return Math.pow(a, b);
}

// Perform the selected operation
function operate(operator, a, b) {
    switch (operator) {
        case "+":
            return add(a, b);
        case "-":
            return subtract(a, b);
        case "*":
            return multiply(a, b);
        case "/":
            return divide(a, b);
        case "^":
            return power(a, b);
        default:
            return null;
    }
}

// Calculator state
let firstOperand = null;
let operator = null;
let currentInput = "0";
let waitingForSecondOperand = false;
let justEvaluated = false;
let expression = "";

let lastOperator = null;
let lastOperand = null;

// Format results
function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    const rounded = Number(number.toFixed(8));

    return String(Object.is(rounded, -0) ? 0 : rounded);
}

// Display operator symbols
function getOperatorSymbol(operator) {
    const symbols = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷",
        "^": "^"
    };

    return symbols[operator] || operator;
}

// Update the calculator display
function updateDisplay() {
    display.textContent = currentInput;
    expressionDisplay.textContent = expression;

    decimalButton.disabled =
        !waitingForSecondOperand &&
        !justEvaluated &&
        currentInput.includes(".");
}

// Show an error message
function showError(message = "Nice try! Haha (:") {
    currentInput = message;
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;
    justEvaluated = true;
    expression = "";

    lastOperator = null;
    lastOperand = null;

    updateDisplay();
}

// Add a digit
function inputDigit(digit) {
    if (justEvaluated) {
        currentInput = digit;
        firstOperand = null;
        operator = null;
        waitingForSecondOperand = false;
        justEvaluated = false;
        expression = "";

        lastOperator = null;
        lastOperand = null;
    } else if (waitingForSecondOperand) {
        currentInput = digit;
        waitingForSecondOperand = false;
    } else if (currentInput === "0") {
        currentInput = digit;
    } else if (currentInput.length < 15) {
        currentInput += digit;
    }

    if (operator !== null && firstOperand !== null) {
        expression =
            `${formatResult(firstOperand)} ${getOperatorSymbol(operator)} ${currentInput}`;
    }

    updateDisplay();
}

// Add a decimal separator
function inputDecimal() {
    if (justEvaluated) {
        currentInput = "0.";
        firstOperand = null;
        operator = null;
        waitingForSecondOperand = false;
        justEvaluated = false;
        expression = "";

        lastOperator = null;
        lastOperand = null;
    } else if (waitingForSecondOperand) {
        currentInput = "0.";
        waitingForSecondOperand = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    if (operator !== null && firstOperand !== null) {
        expression =
            `${formatResult(firstOperand)} ${getOperatorSymbol(operator)} ${currentInput}`;
    }

    updateDisplay();
}

// Handle operator selection
function chooseOperator(nextOperator) {
    if (justEvaluated) {
        justEvaluated = false;
        lastOperator = null;
        lastOperand = null;
    }

    const inputValue = Number(currentInput);

    if (operator !== null && !waitingForSecondOperand) {
        const result = operate(operator, firstOperand, inputValue);

        if (result === null || !Number.isFinite(result)) {
            showError();
            return;
        }

        currentInput = formatResult(result);
        firstOperand = Number(currentInput);
    } else if (firstOperand === null) {
        firstOperand = inputValue;
    }

    operator = nextOperator;
    waitingForSecondOperand = true;

    expression =
        `${formatResult(firstOperand)} ${getOperatorSymbol(nextOperator)}`;

    updateDisplay();
}

// Calculate the result
function calculate() {
    let secondOperand;

    if (operator !== null && firstOperand !== null) {
        if (waitingForSecondOperand) return;

        secondOperand = Number(currentInput);

        lastOperator = operator;
        lastOperand = secondOperand;

        const firstValue = firstOperand;
        const selectedOperator = operator;

        const result = operate(
            selectedOperator,
            firstValue,
            secondOperand
        );

        if (result === null || !Number.isFinite(result)) {
            showError();
            return;
        }

        expression =
            `${formatResult(firstValue)} ${getOperatorSymbol(selectedOperator)} ${formatResult(secondOperand)} =`;

        currentInput = formatResult(result);
        firstOperand = Number(currentInput);
        operator = null;
        waitingForSecondOperand = true;
        justEvaluated = true;

        updateDisplay();
        return;
    }

    // Repeat the previous operation
    if (justEvaluated && lastOperator !== null) {
        const previousValue = Number(currentInput);

        const result = operate(
            lastOperator,
            previousValue,
            lastOperand
        );

        if (result === null || !Number.isFinite(result)) {
            showError();
            return;
        }

        expression =
            `${formatResult(previousValue)} ${getOperatorSymbol(lastOperator)} ${formatResult(lastOperand)} =`;

        currentInput = formatResult(result);
        firstOperand = Number(currentInput);

        updateDisplay();
    }
}

// Apply a single-number operation
function applyUnaryOperation(action) {
    const number = Number(currentInput);

    let result;
    let symbol;

    switch (action) {
        case "square":
            result = number ** 2;
            symbol = "²";
            break;

        case "cube":
            result = number ** 3;
            symbol = "³";
            break;

        case "sqrt":
            if (number < 0) {
                showError("Invalid input!");
                return;
            }

            result = Math.sqrt(number);
            symbol = "√";
            break;

        case "percent":
            result = number / 100;
            symbol = "%";
            break;

        default:
            return;
    }

    if (!Number.isFinite(result)) {
        showError("Result too large!");
        return;
    }

    const formattedNumber = formatResult(number);

    // Format the expression with the correct symbol position
    if (action === "square" || action === "cube" || action === "percent") {
        expression = `${formattedNumber}${symbol}`;
    } else {
        expression = `${symbol}${formattedNumber}`;
    }

    currentInput = formatResult(result);

    if (operator !== null && firstOperand !== null) {
        waitingForSecondOperand = false;
        justEvaluated = false;

        expression =
            `${formatResult(firstOperand)} ${getOperatorSymbol(operator)} ${expression}`;
    } else {
        firstOperand = null;
        operator = null;
        waitingForSecondOperand = false;
        justEvaluated = true;
    }

    lastOperator = null;
    lastOperand = null;

    updateDisplay();
}

// Insert pi
function inputPi() {
    if (justEvaluated) {
        firstOperand = null;
        operator = null;
        expression = "";
        lastOperator = null;
        lastOperand = null;
    }

    currentInput = formatResult(Math.PI);

    if (operator !== null && firstOperand !== null) {
        waitingForSecondOperand = false;

        expression =
            `${formatResult(firstOperand)} ${getOperatorSymbol(operator)} π`;
    } else {
        firstOperand = null;
        operator = null;
        waitingForSecondOperand = false;
        justEvaluated = true;
        expression = "π";
    }

    updateDisplay();
}

// Clear the calculator
function clearCalculator() {
    firstOperand = null;
    operator = null;
    currentInput = "0";
    waitingForSecondOperand = false;
    justEvaluated = false;
    expression = "";

    lastOperator = null;
    lastOperand = null;

    updateDisplay();
}

// Delete the last entered character
function deleteLast() {
    if (waitingForSecondOperand) return;

    if (justEvaluated) {
        firstOperand = null;
        operator = null;
        justEvaluated = false;
        expression = "";

        lastOperator = null;
        lastOperand = null;
    }

    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = "0";
    }

    if (operator !== null && firstOperand !== null) {
        expression =
            `${formatResult(firstOperand)} ${getOperatorSymbol(operator)} ${currentInput}`;
    }

    updateDisplay();
}

// Handle calculator button clicks
buttons.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    if (button.dataset.number !== undefined) {
        inputDigit(button.dataset.number);
    } else if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    } else {
        switch (button.dataset.action) {
            case "clear":
                clearCalculator();
                break;

            case "delete":
                deleteLast();
                break;

            case "decimal":
                inputDecimal();
                break;

            case "equals":
                calculate();
                break;

            case "square":
            case "cube":
            case "sqrt":
            case "percent":
                applyUnaryOperation(button.dataset.action);
                break;

            case "pi":
                inputPi();
                break;
        }
    }
});

// Handle keyboard input
document.addEventListener("keydown", function(event) {
    if (/^[0-9]$/.test(event.key)) {
        inputDigit(event.key);
    } else if (event.key === ".") {
        inputDecimal();
    } else if (["+", "-", "*", "/", "^"].includes(event.key)) {
        chooseOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    } else if (event.key === "Backspace") {
        event.preventDefault();
        deleteLast();
    } else if (event.key === "Escape") {
        clearCalculator();
    } else if (event.key === "%") {
        applyUnaryOperation("percent");
    }
});

// Initialize the calculator
updateDisplay();
