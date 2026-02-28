// Calculator State
let currentValue = '0';
let previousValue = '';
let operation = null;
let shouldResetDisplay = false;
let calculationHistory = [];

// DOM Elements
const display = document.getElementById('display');
const previousOperation = document.getElementById('previousOperation');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

// Get all buttons
const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const clearButton = document.getElementById('btn-clear');
const deleteButton = document.getElementById('btn-delete');
const equalsButton = document.getElementById('btn-equals');
const decimalButton = document.getElementById('btn-decimal');

// Event Listeners for Number Buttons
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        appendNumber(button.dataset.number);
    });
});

// Event Listeners for Operator Buttons
operatorButtons.forEach(button => {
    button.addEventListener('click', () => {
        chooseOperation(button.dataset.operator);
    });
});

// Event Listeners for Special Buttons
clearButton.addEventListener('click', clear);
deleteButton.addEventListener('click', deleteDigit);
equalsButton.addEventListener('click', compute);
decimalButton.addEventListener('click', appendDecimal);
clearHistoryBtn.addEventListener('click', clearHistory);

// Keyboard Support
document.addEventListener('keydown', handleKeyPress);

// Functions
function appendNumber(number) {
    if (shouldResetDisplay) {
        currentValue = '';
        shouldResetDisplay = false;
    }

    if (currentValue === '0') {
        currentValue = number;
    } else {
        currentValue += number;
    }

    updateDisplay();
}

function appendDecimal() {
    if (shouldResetDisplay) {
        currentValue = '0';
        shouldResetDisplay = false;
    }

    // Check if decimal already exists
    if (currentValue.includes('.')) return;

    currentValue += '.';
    updateDisplay();
}

function chooseOperation(operator) {
    if (currentValue === '' && previousValue === '') return;

    if (previousValue !== '') {
        compute();
    }

    operation = operator;
    previousValue = currentValue;
    currentValue = '';
    updatePreviousOperation();
}

function compute() {
    if (operation === null || previousValue === '') return;

    let result;
    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue) || 0;

    // Get operator symbol for history
    let operatorSymbol = operation;
    switch (operation) {
        case '/':
            operatorSymbol = '÷';
            break;
        case '*':
            operatorSymbol = '×';
            break;
        case '-':
            operatorSymbol = '−';
            break;
    }

    switch (operation) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            if (current === 0) {
                showError();
                return;
            }
            result = prev / current;
            break;
        default:
            return;
    }

    // Round to avoid floating point errors
    currentValue = Math.round(result * 100000000) / 100000000;
    currentValue = currentValue.toString();

    // Add to history
    addToHistory(`${previousValue} ${operatorSymbol} ${current}`, currentValue);

    operation = null;
    previousValue = '';
    shouldResetDisplay = true;
    updateDisplay();
    updatePreviousOperation();
}

function clear() {
    currentValue = '0';
    previousValue = '';
    operation = null;
    shouldResetDisplay = false;
    updateDisplay();
    updatePreviousOperation();
}

function deleteDigit() {
    if (shouldResetDisplay) {
        clear();
        return;
    }

    if (currentValue.length === 1) {
        currentValue = '0';
    } else {
        currentValue = currentValue.slice(0, -1);
    }

    updateDisplay();
}

function updateDisplay() {
    // Format number with commas for readability
    let displayValue = currentValue;

    // Handle very long numbers
    if (displayValue.length > 12) {
        displayValue = parseFloat(displayValue).toExponential(6);
    }

    display.textContent = displayValue;
}

function updatePreviousOperation() {
    if (previousValue === '' || operation === null) {
        previousOperation.textContent = '';
        return;
    }

    let operatorSymbol = operation;
    switch (operation) {
        case '/':
            operatorSymbol = '÷';
            break;
        case '*':
            operatorSymbol = '×';
            break;
        case '-':
            operatorSymbol = '−';
            break;
    }

    previousOperation.textContent = `${previousValue} ${operatorSymbol}`;
}

function showError() {
    display.textContent = 'Error';
    display.classList.add('error');

    setTimeout(() => {
        display.classList.remove('error');
        clear();
    }, 1500);
}

function handleKeyPress(e) {
    // Number keys
    if (e.key >= '0' && e.key <= '9') {
        appendNumber(e.key);
    }

    // Operator keys
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        chooseOperation(e.key);
    }

    // Decimal point
    if (e.key === '.' || e.key === ',') {
        appendDecimal();
    }

    // Equals
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        compute();
    }

    // Clear
    if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        clear();
    }

    // Delete/Backspace
    if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        deleteDigit();
    }
}

// History Management Functions
function addToHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date().toLocaleTimeString()
    };

    calculationHistory.unshift(historyItem);

    // Limit history to 50 items
    if (calculationHistory.length > 50) {
        calculationHistory.pop();
    }

    updateHistoryDisplay();
}

function clearHistory() {
    calculationHistory = [];
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    if (calculationHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-history">No calculations yet</p>';
        return;
    }

    historyList.innerHTML = '';

    calculationHistory.forEach((item, index) => {
        const historyItemDiv = document.createElement('div');
        historyItemDiv.className = 'history-item';
        historyItemDiv.innerHTML = `
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
        `;

        // Click to reuse result
        historyItemDiv.addEventListener('click', () => {
            currentValue = item.result;
            shouldResetDisplay = true;
            updateDisplay();
        });

        historyList.appendChild(historyItemDiv);
    });
}

// Initialize display
updateDisplay();
updateHistoryDisplay();
