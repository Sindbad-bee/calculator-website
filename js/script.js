/* Calculator Logic - Classic Layout */
/* Traditional calculator with expression/result display */

class Calculator {
    constructor() {
        this.displayValue = '0'; // Current input value
        this.firstOperand = null;
        this.waitingForSecondOperand = false;
        this.operator = null;
        this.history = [];
        this.memory = 0;
        this.expression = '0'; // Current expression being built
        this.settings = {
            historyEnabled: true,
            scientificMode: false,
            casioVersion: 'fx-991EX',
            angleMode: 'deg',
            featureMode: 'standard' // standard, matrix, complex, statistics, finance, programming, graphing
        };

        this.init();
    }

    // Safe localStorage wrapper - prevents crashes in file:// or private mode
    storageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    init() {
        // Get DOM elements
        this.historyDisplay = document.getElementById('history-display');
        this.expressionDisplay = document.getElementById('expression-display');
        this.resultDisplay = document.getElementById('result-display');
        this.settingsBtn = document.getElementById('settings-btn');
        this.settingsModal = document.getElementById('settings-modal');
        this.historyToggle = document.getElementById('history-toggle');
        this.scientificToggle = document.getElementById('scientific-toggle');
        this.casioVersionSelect = document.getElementById('casio-version');
        this.angleModeSelect = document.getElementById('angle-mode');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');
        this.closeSettingsBtn = document.getElementById('close-settings-btn');
        this.memoryDisplay = document.getElementById('memory-display');
        this.featureModal = document.getElementById('feature-modal');
        this.featureContent = document.getElementById('feature-body');
        this.featureTitle = document.getElementById('feature-title');
        this.closeFeatureBtn = document.getElementById('close-feature-btn');
        this.featureToggle = document.getElementById('feature-toggle');

        // Initialize display
        this.updateDisplay();
        this.updateMemoryDisplay();

        // Load settings from localStorage (safe)
        this.loadSettings();

        // Add event listeners
        this.addEventListeners();

        // Initialize scientific row visibility
        this.updateScientificVisibility();

        // Initialize feature mode
        this.updateFeatureMode();
    }

    addEventListeners() {
        // Settings button
        this.settingsBtn.addEventListener('click', () => {
            this.openSettings();
        });

        // Settings modal events
        this.historyToggle.addEventListener('change', (e) => {
            this.settings.historyEnabled = e.target.checked;
            this.saveSettings();
            this.updateDisplay();
        });

        this.scientificToggle.addEventListener('change', (e) => {
            this.settings.scientificMode = e.target.checked;
            this.saveSettings();
            this.updateScientificVisibility();
        });

        this.casioVersionSelect.addEventListener('change', (e) => {
            this.settings.casioVersion = e.target.value;
            this.saveSettings();
        });

        this.angleModeSelect.addEventListener('change', (e) => {
            this.settings.angleMode = e.target.value;
            this.saveSettings();
        });

        this.featureToggle.addEventListener('change', (e) => {
            this.settings.featureMode = e.target.value;
            this.saveSettings();
            this.updateFeatureMode();
        });

        this.clearHistoryBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear calculation history?')) {
                this.history = [];
                this.updateHistoryDisplay();
                this.saveSettings();
            }
        });

        this.closeSettingsBtn.addEventListener('click', () => {
            this.closeSettings();
        });

        // Close modal when clicking outside
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });

        // Feature modal events
        this.closeFeatureBtn.addEventListener('click', () => {
            this.closeFeatureModal();
        });

        this.featureModal.addEventListener('click', (e) => {
            if (e.target === this.featureModal) {
                this.closeFeatureModal();
            }
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            // Don't handle keys when settings or feature modal is open
            if (this.settingsModal.classList.contains('active') ||
                this.featureModal.classList.contains('active')) {
                if (e.key === 'Escape') {
                    if (this.settingsModal.classList.contains('active')) {
                        this.closeSettings();
                    } else if (this.featureModal.classList.contains('active')) {
                        this.closeFeatureModal();
                    }
                }
                return;
            }

            switch (e.key) {
                case '0':
                case '1':
                case '2':
                case '3':
                case '4':
                case '5':
                case '6':
                case '7':
                case '8':
                case '9':
                    this.inputDigit(e.key);
                    break;
                case '.':
                    this.inputDecimal();
                    break;
                case '+':
                    this.handleOperator('+');
                    break;
                case '-':
                    this.handleOperator('-');
                    break;
                case '*':
                    this.handleOperator('*');
                    break;
                case '/':
                    e.preventDefault();
                    this.handleOperator('/');
                    break;
                case 'Enter':
                case '=':
                    e.preventDefault();
                    this.evaluate();
                    break;
                case 'Backspace':
                    this.backspace();
                    break;
                case 'Escape':
                    this.clear();
                    break;
                case '%':
                    this.handlePercent();
                    break;
            }
        });

        // Add click listeners to all calculator buttons
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', () => {
                const action = button.dataset.action;
                const value = button.dataset.value;

                // Handle number buttons (those without data-action but with data-value)
                if (!action && value !== undefined) {
                    this.inputDigit(value);
                    return;
                }

                switch (action) {
                    case 'decimal':
                        this.inputDecimal();
                        break;
                    case 'add':
                        this.handleOperator('+');
                        break;
                    case 'subtract':
                        this.handleOperator('-');
                        break;
                    case 'multiply':
                        this.handleOperator('*');
                        break;
                    case 'divide':
                        this.handleOperator('/');
                        break;
                    case 'power':
                        this.handleOperator('^');
                        break;
                    case 'mod':
                        this.handleOperator('%');
                        break;
                    case 'equals':
                        this.evaluate();
                        break;
                    case 'clear':
                        this.clear();
                        break;
                    case 'toggle-sign':
                        this.toggleSign();
                        break;
                    case 'percentage':
                        this.handlePercent();
                        break;
                    case 'sin':
                    case 'cos':
                    case 'tan':
                    case 'pi':
                    case 'log':
                    case 'ln':
                    case 'sqrt':
                    case 'factorial':
                    case 'exp':
                    case 'ans':
                        this.handleFunction(action);
                        break;
                    case 'matrix':
                        this.openFeatureModal('matrix');
                        break;
                    case 'complex':
                        this.openFeatureModal('complex');
                        break;
                    case 'statistics':
                        this.openFeatureModal('statistics');
                        break;
                    case 'finance':
                        this.openFeatureModal('finance');
                        break;
                }
            });
        });
    }

    // Display updates
    updateDisplay() {
        // Update expression display (what's being built)
        if (this.expression === '') {
            this.expressionDisplay.textContent = '0';
        } else {
            this.expressionDisplay.textContent = this.expression;
        }

        // Update result display (current value or result)
        // Check if displayValue is not a number (like 'Error')
        if (isNaN(parseFloat(this.displayValue))) {
            this.resultDisplay.textContent = this.displayValue;
        } else {
            // Format the number nicely
            const num = parseFloat(this.displayValue);
            if (Number.isInteger(num) && Math.abs(num) < 1e15) {
                this.resultDisplay.textContent = num.toString();
            } else if (Math.abs(num) >= 1e15 || (Math.abs(num) < 1e-9 && num !== 0)) {
                this.resultDisplay.textContent = num.toExponential(6);
            } else {
                this.resultDisplay.textContent = num.toString();
            }
        }

        // Update history display if enabled
        if (this.settings.historyEnabled) {
            this.updateHistoryDisplay();
        } else {
            this.historyDisplay.textContent = '';
        }
    }

    updateMemoryDisplay() {
        if (this.memoryDisplay) {
            const memValue = this.memory !== 0 ? this.memory : 0;
            if (Number.isInteger(memValue) && Math.abs(memValue) < 1e15) {
                this.memoryDisplay.textContent = memValue.toString();
            } else if (Math.abs(memValue) >= 1e15 || (Math.abs(memValue) < 1e-9 && memValue !== 0)) {
                this.memoryDisplay.textContent = memValue.toExponential(6);
            } else {
                this.memoryDisplay.textContent = memValue.toString();
            }
        }
    }

    updateHistoryDisplay() {
        if (this.history.length === 0) {
            this.historyDisplay.textContent = '';
            return;
        }

        // Show last 5 history items
        const recentHistory = this.history.slice(-5).map(entry => {
            return `${entry.expression} = ${entry.result}`;
        }).join('  ');

        this.historyDisplay.textContent = recentHistory;
    }

    // Input handling
    inputDigit(digit) {
        if (this.waitingForSecondOperand) {
            this.displayValue = digit;
            this.waitingForSecondOperand = false;
            // When starting a new number after an operator, add to expression
            if (this.expression.endsWith('+') || this.expression.endsWith('-') ||
                this.expression.endsWith('×') || this.expression.endsWith('÷') ||
                this.expression.endsWith('^') || this.expression.endsWith('%')) {
                this.expression += ' ' + digit + ' ';
            } else {
                this.expression = digit;
            }
        } else {
            if (this.displayValue === '0') {
                this.displayValue = digit;
                this.expression = digit;
            } else {
                this.displayValue += digit;
                // Update expression - replace last number if we're continuing the same number
                if (this.expression.endsWith(' ') && !isNaN(parseFloat(this.expression.trim().split(' ').pop()))) {
                    // Replace the last number in expression
                    const parts = this.expression.trim().split(' ');
                    parts[parts.length - 1] = digit;
                    this.expression = parts.join(' ');
                } else if (!isNaN(parseFloat(this.expression))) {
                    // Continuing the same number
                    this.expression += digit;
                } else {
                    // Starting a new number after an operator
                    this.expression += digit;
                }
            }
        }
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.waitingForSecondOperand) {
            this.displayValue = '0.';
            this.waitingForSecondOperand = false;
            this.expression = '0.';
            this.updateDisplay();
            return;
        }

        if (!this.displayValue.includes('.')) {
            this.displayValue += '.';
            // Update expression
            if (this.expression.endsWith(' ') && !isNaN(parseFloat(this.expression.trim().split(' ').pop()))) {
                // Replace the last number in expression
                const parts = this.expression.trim().split(' ');
                parts[parts.length - 1] = this.displayValue;
                this.expression = parts.join(' ');
            } else if (!isNaN(parseFloat(this.expression))) {
                // Continuing the same number
                this.expression = this.displayValue;
            } else {
                // Starting with decimal
                this.expression = this.displayValue;
            }
            this.updateDisplay();
        }
    }

    handleOperator(nextOperator) {
        const inputValue = parseFloat(this.displayValue);

        if (this.operator && this.waitingForSecondOperand) {
            this.operator = nextOperator;
            return;
        }

        if (this.firstOperand === null && !isNaN(inputValue)) {
            this.firstOperand = inputValue;
        } else if (this.operator) {
            const result = this.calculate(this.firstOperand, inputValue, this.operator);
            this.displayValue = String(result);
            this.firstOperand = result;
            // Update expression with the result
            this.expression = this.displayValue + ' ';
        }

        this.waitingForSecondOperand = true;
        this.operator = nextOperator;

        // Update expression with the operator
        let operatorSymbol = '';
        switch (nextOperator) {
            case '+': operatorSymbol = '+'; break;
            case '-': operatorSymbol = '-'; break;
            case '*': operatorSymbol = '×'; break;
            case '/': operatorSymbol = '÷'; break;
            case '^': operatorSymbol = '^'; break;
            case '%': operatorSymbol = '%'; break;
        }
        this.expression += ' ' + operatorSymbol + ' ';
        this.updateDisplay();
    }

    calculate(firstOperand, secondOperand, operator) {
        if (isNaN(firstOperand) || isNaN(secondOperand)) return 0;

        switch (operator) {
            case '+':
                return firstOperand + secondOperand;
            case '-':
                return firstOperand - secondOperand;
            case '*':
                return firstOperand * secondOperand;
            case '/':
                return secondOperand !== 0 ? firstOperand / secondOperand : 'Error';
            case '^':
                return Math.pow(firstOperand, secondOperand);
            case '%':
                return secondOperand !== 0 ? firstOperand % secondOperand : 'Error';
            default:
                return secondOperand;
        }
    }

    evaluate() {
        if (this.operator === null || this.waitingForSecondOperand) {
            return;
        }

        const secondOperand = parseFloat(this.displayValue);
        const result = this.calculate(this.firstOperand, secondOperand, this.operator);

        // Add to history
        const expression = `${this.firstOperand} ${this.operator} ${secondOperand}`;
        this.addToHistory(expression, result);

        this.displayValue = String(result);
        this.firstOperand = null;
        this.waitingForSecondOperand = true;
        this.operator = null;

        // Update expression to show the full calculation and result
        this.expression = expression + ' = ' + result;
        this.updateDisplay();
    }

    clear() {
        this.displayValue = '0';
        this.firstOperand = null;
        this.waitingForSecondOperand = false;
        this.operator = null;
        this.expression = '0';
        this.updateDisplay();
    }

    backspace() {
        if (this.waitingForSecondOperand) return;
        if (this.displayValue.length > 1) {
            this.displayValue = this.displayValue.slice(0, -1);
            // Update expression - remove last character
            if (this.expression.length > 1) {
                this.expression = this.expression.slice(0, -1);
                // If we removed a space and now end with space, clean it up
                if (this.expression.endsWith(' ')) {
                    this.expression = this.expression.trim();
                }
            } else {
                this.expression = '0';
            }
        } else {
            this.displayValue = '0';
            this.expression = '0';
        }
        this.updateDisplay();
    }

    toggleSign() {
        if (this.displayValue === '0') return;
        this.displayValue = (parseFloat(this.displayValue) * -1).toString();
        // Update expression - toggle sign of last number
        if (this.expression.trim() === this.displayValue.slice(0, -1)) {
            // Simple case: just the number
            this.expression = this.displayValue;
        } else {
            // More complex: find and replace the last number
            const parts = this.expression.trim().split(' ');
            if (parts.length > 0) {
                const lastPart = parts[parts.length - 1];
                if (!isNaN(parseFloat(lastPart))) {
                    parts[parts.length - 1] = (parseFloat(lastPart) * -1).toString();
                    this.expression = parts.join(' ');
                }
            }
        }
        this.updateDisplay();
    }

    handlePercent() {
        if (this.waitingForSecondOperand) return;
        this.displayValue = (parseFloat(this.displayValue) / 100).toString();
        // Update expression - apply percentage to last number
        if (this.expression.trim() === this.displayValue.slice(0, -1) + '00') {
            // Simple case: just the number
            this.expression = this.displayValue;
        } else {
            // More complex: find and replace the last number
            const parts = this.expression.trim().split(' ');
            if (parts.length > 0) {
                const lastPart = parts[parts.length - 1];
                if (!isNaN(parseFloat(lastPart))) {
                    parts[parts.length - 1] = (parseFloat(lastPart) / 100).toString();
                    this.expression = parts.join(' ');
                }
            }
        }
        this.updateDisplay();
    }

    handleFunction(func) {
        const value = parseFloat(this.displayValue);
        let result;

        switch (func) {
            case 'sin':
                result = Math.sin(this.toRadians(value));
                break;
            case 'cos':
                result = Math.cos(this.toRadians(value));
                break;
            case 'tan':
                result = Math.tan(this.toRadians(value));
                break;
            case 'pi':
                this.displayValue = Math.PI.toString();
                this.expression = this.displayValue;
                this.updateDisplay();
                return;
            case 'log':
                result = Math.log10(value);
                break;
            case 'ln':
                result = Math.log(value);
                break;
            case 'sqrt':
                result = Math.sqrt(value);
                break;
            case 'factorial':
                if (!Number.isInteger(value) || value < 0) {
                    this.displayValue = 'Error';
                    this.expression = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = this.factorial(Math.floor(value));
                break;
            case 'exp':
                result = Math.exp(value);
                break;
            case 'ans':
                if (this.history.length > 0) {
                    this.displayValue = this.history[this.history.length - 1].result.toString();
                    this.expression = this.displayValue;
                    this.updateDisplay();
                    return;
                }
                break;
            default:
                return;
        }

        if (result !== undefined) {
            this.displayValue = String(result);
            this.expression = this.displayValue;
            this.updateDisplay();
        }
    }

    factorial(n) {
        if (n === 0 || n === 1) return 1;
        return n * this.factorial(n - 1);
    }

    // Helper methods for angle conversion
    toRadians(degrees) {
        switch (this.settings.angleMode) {
            case 'deg':
                return degrees * Math.PI / 180;
            case 'rad':
                return degrees;
            case 'grad':
                return degrees * Math.PI / 200;
            default:
                return degrees * Math.PI / 180;
        }
    }

    toDegrees(radians) {
        switch (this.settings.angleMode) {
            case 'deg':
                return radians;
            case 'rad':
                return radians * 180 / Math.PI;
            case 'grad':
                return radians * 200 / Math.PI;
            default:
                return radians;
        }
    }

    // Memory functions
    memoryStore() {
        this.memory = parseFloat(this.displayValue);
        this.updateMemoryDisplay();
    }

    memoryRecall() {
        this.displayValue = this.memory.toString();
        this.expression = this.displayValue;
        this.waitingForSecondOperand = false;
        this.updateDisplay();
    }

    memoryClear() {
        this.memory = 0;
        this.updateMemoryDisplay();
    }

    memoryAdd() {
        this.memory += parseFloat(this.displayValue);
        this.updateMemoryDisplay();
    }

    memorySubtract() {
        this.memory -= parseFloat(this.displayValue);
        this.updateMemoryDisplay();
    }

    // History management
    addToHistory(expression, result) {
        if (!this.settings.historyEnabled) return;

        this.history.push({
            expression: expression,
            result: result,
            timestamp: new Date().toLocaleTimeString()
        });

        // Limit history to 50 entries
        if (this.history.length > 50) {
            this.history.shift();
        }

        this.updateHistoryDisplay();
        this.saveSettings();
    }

    // Settings management
    loadSettings() {
        if (!this.storageAvailable()) return;

        const savedSettings = localStorage.getItem('calculatorSettings');
        if (savedSettings) {
            try {
                const parsed = JSON.parse(savedSettings);
                this.settings = {...this.settings, ...parsed};
            } catch (e) {
                console.error('Failed to parse settings:', e);
            }
        }

        // Apply loaded settings
        this.historyToggle.checked = this.settings.historyEnabled;
        this.scientificToggle.checked = this.settings.scientificMode;
        this.casioVersionSelect.value = this.settings.casioVersion;
        this.angleModeSelect.value = this.settings.angleMode || 'deg';
        this.featureToggle.value = this.settings.featureMode || 'standard';
        this.updateScientificVisibility();
        this.updateFeatureMode();
        this.updateHistoryDisplay();
    }

    saveSettings() {
        if (!this.storageAvailable()) return;
        localStorage.setItem('calculatorSettings', JSON.stringify(this.settings));
    }

    openSettings() {
        this.settingsModal.classList.add('active');
        // Sync UI with current settings
        this.historyToggle.checked = this.settings.historyEnabled;
        this.scientificToggle.checked = this.settings.scientificMode;
        this.casioVersionSelect.value = this.settings.casioVersion;
        this.angleModeSelect.value = this.settings.angleMode;
        this.featureToggle.value = this.settings.featureMode;
    }

    closeSettings() {
        this.settingsModal.classList.remove('active');
    }

    updateScientificVisibility() {
        const container = document.querySelector('.calculator-container');
        if (this.settings.scientificMode) {
            container.classList.add('scientific-mode-active');
        } else {
            container.classList.remove('scientific-mode-active');
        }
    }

    updateFeatureMode() {
        const container = document.querySelector('.calculator-container');
        // Remove all feature mode classes
        container.classList.remove(
            'matrix-mode',
            'complex-mode',
            'statistics-mode',
            'finance-mode',
            'programming-mode',
            'graphing-mode'
        );

        // Add the current mode class
        const modeClass = `${this.settings.featureMode}-mode`;
        if (this.settings.featureMode !== 'standard') {
            container.classList.add(modeClass);
        }

        // Update feature buttons active state
        document.querySelectorAll('.feature-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.action === this.settings.featureMode);
        });
    }

    openFeatureModal(featureType) {
        this.settings.featureMode = featureType;
        this.featureToggle.value = featureType;
        this.updateFeatureMode();

        // Load feature-specific content
        this.loadFeatureContent(featureType);

        // Show modal
        this.featureModal.classList.add('active');
    }

    closeFeatureModal() {
        this.featureModal.classList.remove('active');
        this.featureContent.innerHTML = '';
    }

    loadFeatureContent(featureType) {
        this.featureTitle.textContent = `${this.capitalizeFirstLetter(featureType)} Calculator`;

        let content = '';
        switch (featureType) {
            case 'matrix':
                content = this.createMatrixCalculator();
                break;
            case 'complex':
                content = this.createComplexCalculator();
                break;
            case 'statistics':
                content = this.createStatisticsCalculator();
                break;
            case 'finance':
                content = this.createFinancialCalculator();
                break;
            case 'programming':
                content = this.createProgrammingCalculator();
                break;
            case 'graphing':
                content = this.createGraphingCalculator();
                break;
            default:
                content = '<p>Feature coming soon...</p>';
        }

        this.featureContent.innerHTML = content;
        this.initializeFeatureLogic(featureType);
    }

    capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    createMatrixCalculator() {
        return `
            <div class="feature-content">
                <h3>Matrix Operations</h3>
                <div class="input-group">
                    <label for="matrix-size">Matrix Size:</label>
                    <select id="matrix-size">
                        <option value="2">2x2</option>
                        <option value="3" selected>3x3</option>
                        <option value="4">4x4</option>
                    </select>
                </div>
                <div class="matrix-inputs" id="matrix-inputs">
                    <!-- Matrix inputs will be generated here -->
                </div>
                <div class="button-group">
                    <button class="btn feature-btn" id="calc-determinant">det</button>
                    <button class="btn feature-btn" id="calc-inverse">inv</button>
                    <button class="btn feature-btn" id="calc-transpose">T</button>
                    <button class="btn feature-btn" id="calc-eigen">eig</button>
                </div>
                <div class="result-display" id="matrix-result">
                    <div class="label">Result:</div>
                    <div class="value" id="matrix-value"></div>
                </div>
            </div>
        `;
    }

    createComplexCalculator() {
        return `
            <div class="feature-content">
                <h3>Complex Number Calculator</h3>
                <div class="input-group">
                    <label>Complex Number (a + bi):</label>
                    <div class="complex-input">
                        <input type="number" id="complex-real" placeholder="Real part" value="0">
                        <span>+</span>
                        <input type="number" id="complex-imag" placeholder="Imaginary part" value="0">
                        <span>i</span>
                    </div>
                </div>
                <div class="button-group">
                    <button class="btn feature-btn" id="complex-conjugate">conj</button>
                    <button class="btn feature-btn" id="complex-magnitude">|z|</button>
                    <button class="btn feature-btn" id="complex-argument">arg(z)</button>
                    <button class="btn feature-btn" id="complex-conjugate">√</button>
                </div>
                <div class="result-display" id="complex-result">
                    <div class="label">Result:</div>
                    <div class="value" id="complex-value"></div>
                </div>
            </div>
        `;
    }

    createStatisticsCalculator() {
        return `
            <div class="feature-content">
                <h3>Statistics Calculator</h3>
                <div class="input-group">
                    <label>Enter numbers (comma-separated):</label>
                    <textarea id="stats-input" placeholder="1, 2, 3, 4, 5"></textarea>
                </div>
                <div class="button-group">
                    <button class="btn feature-btn" id="calc-mean">Mean</button>
                    <button class="btn feature-btn" id="calc-median">Median</button>
                    <button class="btn feature-btn" id="calc-mode">Mode</button>
                    <button class="btn feature-btn" id="calc-stddev">StdDev</button>
                    <button class="btn feature-btn" id="calc-variance">Variance</button>
                </div>
                <div class="result-display" id="stats-result">
                    <div class="label">Result:</div>
                    <div class="value" id="stats-value"></div>
                </div>
            </div>
        `;
    }

    createFinancialCalculator() {
        return `
            <div class="feature-content">
                <h3>Financial Calculator</h3>
                <div class="input-group">
                    <label>Present Value (PV):</label>
                    <input type="number" id="fv-pv" placeholder="Present Value">
                </div>
                <div class="input-group">
                    <label>Future Value (FV):</label>
                    <input type="number" id="fv-fv" placeholder="Future Value">
                </div>
                <div class="input-group">
                    <label>Interest Rate (%):</label>
                    <input type="number" id="fv-rate" placeholder="Interest Rate">
                </div>
                <div class="input-group">
                    <label>Number of Periods:</label>
                    <input type="number" id="fv-periods" placeholder="Periods">
                </div>
                <div class="button-group">
                    <button class="btn feature-btn" id="calc-fv">FV</button>
                    <button class="btn feature-btn" id="calc-pv">PV</button>
                    <button class="btn feature-btn" id="calc-rate">Rate</button>
                    <button class="btn feature-btn" id="calc-periods">Periods</button>
                    <button class="btn feature-btn" id="calc-pmt">PMT</button>
                </div>
                <div class="result-display" id="fv-result">
                    <div class="label">Result:</div>
                    <div class="value" id="fv-value"></div>
                </div>
            </div>
        `;
    }

    createProgrammingCalculator() {
        return `
            <div class="feature-content">
                <h3>Programmer Calculator</h3>
                <div class="input-group">
                    <label>Number Base:</label>
                    <select id="prog-base">
                        <option value="bin">Binary (2)</option>
                        <option value="oct">Octal (8)</option>
                        <option value="dec" selected>Decimal (10)</option>
                        <option value="hex">Hexadecimal (16)</option>
                    </select>
                </div>
                <div class="input-group">
                    <label>Value:</label>
                    <input type="text" id="prog-value" placeholder="Enter number">
                </div>
                <div class="button-group">
                    <button class="btn feature-btn" id="prog-and">AND</button>
                    <button class="btn feature-btn" id="prog-or">OR</button>
                    <button class="btn feature-btn" id="prog-xor">XOR</button>
                    <button class="btn feature-btn" id="prog-not">NOT</button>
                    <button class="btn feature-btn" id="prog-lshift"><<</button>
                    <button class="btn feature-btn" id="prog-rshift">>></button>
                </div>
                <div class="result-display" id="prog-result">
                    <div class="label">Result:</div>
                    <div class="value" id="prog-value"></div>
                </div>
            </div>
        `;
    }

    createGraphingCalculator() {
        return `
            <div class="feature-content">
                <h3>Graphing Calculator</h3>
                <div class="input-group">
                    <label>Function f(x):</label>
                    <input type="text" id="graph-function" placeholder="e.g., x^2, sin(x), 2*x+1">
                </div>
                <div class="input-group">
                    <label>X Range:</label>
                    <div class="range-inputs">
                        <input type="number" id="graph-xmin" placeholder="X min" value="-10">
                        <span>to</span>
                        <input type="number" id="graph-xmax" placeholder="X max" value="10">
                    </div>
                </div>
                <div class="button-group">
                    <button class="btn feature-btn" id="graph-plot">Plot</button>
                    <button class="btn feature-btn" id="graph-clear">Clear</button>
                </div>
                <div class="graph-container">
                    <canvas id="graph-canvas" width="400" height="300"></canvas>
                </div>
                <div class="result-display" id="graph-info">
                    <div class="label">Info:</div>
                    <div class="value" id="graph-value">Ready to plot</div>
                </div>
            </div>
        `;
    }

    initializeFeatureLogic(featureType) {
        switch (featureType) {
            case 'matrix':
                this.initMatrixCalculator();
                break;
            case 'complex':
                this.initComplexCalculator();
                break;
            case 'statistics':
                this.initStatisticsCalculator();
                break;
            case 'finance':
                this.initFinancialCalculator();
                break;
            case 'programming':
                this.initProgrammingCalculator();
                break;
            case 'graphing':
                this.initGraphingCalculator();
                break;
        }
    }

    initMatrixCalculator() {
        const matrixSizeSelect = document.getElementById('matrix-size');
        const matrixInputsDiv = document.getElementById('matrix-inputs');
        const resultDisplay = document.getElementById('matrix-value');

        // Generate matrix inputs based on size
        const generateMatrixInputs = (size) => {
            matrixInputsDiv.innerHTML = '';
            for (let i = 0; i < size; i++) {
                const rowDiv = document.createElement('div');
                rowDiv.className = 'matrix-row';
                for (let j = 0; j < size; j++) {
                    const input = document.createElement('input');
                    input.type = 'number';
                    input.className = 'matrix-input';
                    input.value = '0';
                    input.dataset.row = i;
                    input.dataset.col = j;
                    rowDiv.appendChild(input);
                }
                matrixInputsDiv.appendChild(rowDiv);
            }
        };

        // Initialize with default size
        generateMatrixInputs(parseInt(matrixSizeSelect.value));

        // Update inputs when size changes
        matrixSizeSelect.addEventListener('change', () => {
            generateMatrixInputs(parseInt(matrixSizeSelect.value));
        });

        // Matrix operations
        document.getElementById('calc-determinant').addEventListener('click', () => {
            const size = parseInt(matrixSizeSelect.value);
            const matrix = [];

            for (let i = 0; i < size; i++) {
                const row = [];
                for (let j = 0; j < size; j++) {
                    const input = document.querySelector(`.matrix-input[data-row="${i}"][data-col="${j}"]`);
                    row.push(parseFloat(input.value) || 0);
                }
                matrix.push(row);
            }

            const determinant = this.calculateDeterminant(matrix);
            resultDisplay.textContent = isNaN(determinant) ? 'Error' : determinant.toString();
        });

        document.getElementById('calc-inverse').addEventListener('click', () => {
            const size = parseInt(matrixSizeSelect.value);
            const matrix = [];

            for (let i = 0; i < size; i++) {
                const row = [];
                for (let j = 0; j < size; j++) {
                    const input = document.querySelector(`.matrix-input[data-row="${i}"][data-col="${j}"]`);
                    row.push(parseFloat(input.value) || 0);
                }
                matrix.push(row);
            }

            try {
                const inverse = this.calculateInverse(matrix);
                resultDisplay.textContent = inverse ? 'Inverse calculated' : 'Not invertible';
            } catch (e) {
                resultDisplay.textContent = 'Error';
            }
        });

        document.getElementById('calc-transpose').addEventListener('click', () => {
            const size = parseInt(matrixSizeSelect.value);
            const matrix = [];

            for (let i = 0; i < size; i++) {
                const row = [];
                for (let j = 0; j < size; j++) {
                    const input = document.querySelector(`.matrix-input[data-row="${i}"][data-col="${j}"]`);
                    row.push(parseFloat(input.value) || 0);
                }
                matrix.push(row);
            }

            const transpose = this.calculateTranspose(matrix);
            resultDisplay.textContent = transpose ? 'Transpose calculated' : 'Error';
        });
    }

    initComplexCalculator() {
        const realInput = document.getElementById('complex-real');
        const imagInput = document.getElementById('complex-imag');
        const resultDisplay = document.getElementById('complex-value');

        document.getElementById('complex-conjugate').addEventListener('click', () => {
            const real = parseFloat(realInput.value) || 0;
            const imag = parseFloat(imagInput.value) || 0;
            resultDisplay.textContent = `${real} - ${Math.abs(imag)}i`;
        });

        document.getElementById('complex-magnitude').addEventListener('click', () => {
            const real = parseFloat(realInput.value) || 0;
            const imag = parseFloat(imagInput.value) || 0;
            const magnitude = Math.sqrt(real * real + imag * imag);
            resultDisplay.textContent = magnitude.toString();
        });

        document.getElementById('complex-argument').addEventListener('click', () => {
            const real = parseFloat(realInput.value) || 0;
            const imag = parseFloat(imagInput.value) || 0;
            const argument = Math.atan2(imag, real) * 180 / Math.PI; // in degrees
            resultDisplay.textContent = argument.toFixed(2) + '°';
        });
    }

    initStatisticsCalculator() {
        const inputArea = document.getElementById('stats-input');
        const resultDisplay = document.getElementById('stats-value');

        document.getElementById('calc-mean').addEventListener('click', () => {
            const numbers = this.parseNumbers(inputArea.value);
            if (numbers.length === 0) {
                resultDisplay.textContent = 'No data';
                return;
            }
            const mean = numbers.reduce((sum, val) => sum + val, 0) / numbers.length;
            resultDisplay.textContent = mean.toString();
        });

        document.getElementById('calc-median').addEventListener('click', () => {
            const numbers = this.parseNumbers(inputArea.value).sort((a, b) => a - b);
            if (numbers.length === 0) {
                resultDisplay.textContent = 'No data';
                return;
            }
            const mid = Math.floor(numbers.length / 2);
            const median = numbers.length % 2 === 0 ?
                (numbers[mid - 1] + numbers[mid]) / 2 :
                numbers[mid];
            resultDisplay.textContent = median.toString();
        });

        document.getElementById('calc-mode').addEventListener('click', () => {
            const numbers = this.parseNumbers(inputArea.value);
            if (numbers.length === 0) {
                resultDisplay.textContent = 'No data';
                return;
            }
            const frequency = {};
            let maxFreq = 0;
            let mode = null;

            numbers.forEach(num => {
                frequency[num] = (frequency[num] || 0) + 1;
                if (frequency[num] > maxFreq) {
                    maxFreq = frequency[num];
                    mode = num;
                }
            });

            resultDisplay.textContent = mode !== null ? mode.toString() : 'No mode';
        });

        document.getElementById('calc-stddev').addEventListener('click', () => {
            const numbers = this.parseNumbers(inputArea.value);
            if (numbers.length === 0) {
                resultDisplay.textContent = 'No data';
                return;
            }
            const mean = numbers.reduce((sum, val) => sum + val, 0) / numbers.length;
            const variance = numbers.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / numbers.length;
            const stddev = Math.sqrt(variance);
            resultDisplay.textContent = stddev.toString();
        });

        document.getElementById('calc-variance').addEventListener('click', () => {
            const numbers = this.parseNumbers(inputArea.value);
            if (numbers.length === 0) {
                resultDisplay.textContent = 'No data';
                return;
            }
            const mean = numbers.reduce((sum, val) => sum + val, 0) / numbers.length;
            const variance = numbers.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / numbers.length;
            resultDisplay.textContent = variance.toString();
        });
    }

    initFinancialCalculator() {
        const pvInput = document.getElementById('fv-pv');
        const fvInput = document.getElementById('fv-fv');
        const rateInput = document.getElementById('fv-rate');
        const periodsInput = document.getElementById('fv-periods');
        const resultDisplay = document.getElementById('fv-value');

        document.getElementById('calc-fv').addEventListener('click', () => {
            const pv = parseFloat(pvInput.value) || 0;
            const rate = (parseFloat(rateInput.value) || 0) / 100;
            const periods = parseInt(periodsInput.value) || 0;
            const fv = pv * Math.pow(1 + rate, periods);
            resultDisplay.textContent = fv.toString();
        });

        document.getElementById('calc-pv').addEventListener('click', () => {
            const fv = parseFloat(fvInput.value) || 0;
            const rate = (parseFloat(rateInput.value) || 0) / 100;
            const periods = parseInt(periodsInput.value) || 0;
            if (rate === -1) {
                resultDisplay.textContent = 'Error';
                return;
            }
            const pv = fv / Math.pow(1 + rate, periods);
            resultDisplay.textContent = pv.toString();
        });
    }

    initProgrammingCalculator() {
        const baseSelect = document.getElementById('prog-base');
        const valueInput = document.getElementById('prog-value');
        const resultDisplay = document.getElementById('prog-value');

        document.getElementById('prog-and').addEventListener('click', () => {
            const value1 = parseInt(valueInput.value, this.getBaseFromSelect(baseSelect));
            // For simplicity, using a second input or last result
            const value2 = this.lastResult || 0;
            const result = value1 & value2;
            resultDisplay.textContent = this.formatNumber(result, baseSelect.value);
            this.lastResult = result;
        });

        document.getElementById('prog-or').addEventListener('click', () => {
            const value1 = parseInt(valueInput.value, this.getBaseFromSelect(baseSelect));
            const value2 = this.lastResult || 0;
            const result = value1 | value2;
            resultDisplay.textContent = this.formatNumber(result, baseSelect.value);
            this.lastResult = result;
        });
    }

    initGraphingCalculator() {
        const canvas = document.getElementById('graph-canvas');
        const ctx = canvas.getContext('2d');
        const functionInput = document.getElementById('graph-function');
        const xminInput = document.getElementById('graph-xmin');
        const xmaxInput = document.getElementById('graph-xmax');
        const infoDisplay = document.getElementById('graph-value');

        document.getElementById('graph-plot').addEventListener('click', () => {
            try {
                const expr = functionInput.value.trim();
                const xmin = parseFloat(xminInput.value) || -10;
                const xmax = parseFloat(xmaxInput.value) || 10;

                if (xmin >= xmax) {
                    infoDisplay.textContent = 'X min must be less than X max';
                    return;
                }

                this.drawFunction(ctx, expr, xmin, xmax, canvas.width, canvas.height);
                infoDisplay.textContent = `Plotted: f(x) = ${expr}`;
            } catch (e) {
                infoDisplay.textContent = 'Error in function';
                console.error('Graph error:', e);
            }
        });

        document.getElementById('graph-clear').addEventListener('click', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            // Draw axes
            this.drawAxes(ctx, canvas.width, canvas.height);
            infoDisplay.textContent = 'Cleared';
        });

        // Draw initial axes
        this.drawAxes(ctx, canvas.width, canvas.height);
    }

    getBaseFromSelect(selectElement) {
        const value = selectElement.value;
        switch (value) {
            case 'bin': return 2;
            case 'oct': return 8;
            case 'dec': return 10;
            case 'hex': return 16;
            default: return 10;
        }
    }

    formatNumber(number, base) {
        switch (base) {
            case 2: return number.toString(2);
            case 8: return number.toString(8);
            case 10: return number.toString();
            case 16: return number.toString(16).toUpperCase();
            default: return number.toString();
        }
    }

    parseNumbers(input) {
        return input
            .split(',')
            .map(str => str.trim())
            .filter(str => str.length > 0)
            .map(str => {
                const num = parseFloat(str);
                return isNaN(num) ? null : num;
            })
            .filter(num => num !== null);
    }

    calculateDeterminant(matrix) {
        const n = matrix.length;
        if (n === 2) {
            return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
        }

        let det = 0;
        for (let col = 0; col < n; col++) {
            const minor = [];
            for (let i = 1; i < n; i++) {
                const row = [];
                for (let j = 0; j < n; j++) {
                    if (j !== col) row.push(matrix[i][j]);
                }
                minor.push(row);
            }
            const sign = col % 2 === 0 ? 1 : -1;
            det += sign * matrix[0][col] * this.calculateDeterminant(minor);
        }
        return det;
    }

    calculateInverse(matrix) {
        const n = matrix.length;
        const det = this.calculateDeterminant(matrix);
        if (det === 0) return null;

        // Calculate adjugate matrix
        const adjugate = [];
        for (let i = 0; i < n; i++) {
            const row = [];
            for (let j = 0; j < n; j++) {
                // Calculate cofactor
                const minor = [];
                for (let rowIdx = 0; rowIdx < n; rowIdx++) {
                    if (rowIdx === i) continue;
                    const rowCopy = [];
                    for (let colIdx = 0; colIdx < n; colIdx++) {
                        if (colIdx === j) continue;
                        rowCopy.push(matrix[rowIdx][colIdx]);
                    }
                    minor.push(rowCopy);
                }
                const cofactor = Math.pow(-1, i + j) * this.calculateDeterminant(minor);
                row.push(cofactor);
            }
            adjugate.push(row);
        }

        // Transpose adjugate to get adjoint
        const adjoint = [];
        for (let i = 0; i < n; i++) {
            const row = [];
            for (let j = 0; j < n; j++) {
                row.push(adjugate[j][i]);
            }
            adjoint.push(row);
        }

        // Divide by determinant
        const inverse = [];
        for (let i = 0; i < n; i++) {
            const row = [];
            for (let j = 0; j < n; j++) {
                row.push(adjoint[i][j] / det);
            }
            inverse.push(row);
        }

        return inverse;
    }

    calculateTranspose(matrix) {
        const n = matrix.length;
        const m = matrix[0].length;
        const transpose = [];
        for (let i = 0; i < m; i++) {
            const row = [];
            for (let j = 0; j < n; j++) {
                row.push(matrix[j][i]);
            }
            transpose.push(row);
        }
        return transpose;
    }

    drawAxes(ctx, width, height) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;

        // Draw x-axis
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();

        // Draw y-axis
        ctx.beginPath();
        ctx.moveTo(width / 2, 0);
        ctx.lineTo(width / 2, height);
        ctx.stroke();

        // Draw tick marks
        const tickSize = 5;
        const xTicks = Math.floor(width / 50);
        const yTicks = Math.floor(height / 50);

        // X-axis ticks
        for (let i = 1; i < xTicks; i++) {
            const x = i * 50;
            if (x !== width / 2) {
                ctx.beginPath();
                ctx.moveTo(x, height / 2 - tickSize / 2);
                ctx.lineTo(x, height / 2 + tickSize / 2);
                ctx.stroke();
            }
        }

        // Y-axis ticks
        for (let i = 1; i < yTicks; i++) {
            const y = i * 50;
            if (y !== height / 2) {
                ctx.beginPath();
                ctx.moveTo(width / 2 - tickSize / 2, y);
                ctx.lineTo(width / 2 + tickSize / 2, y);
                ctx.stroke();
            }
        }
    }

    drawFunction(ctx, expr, xmin, xmax, width, height) {
        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw axes
        this.drawAxes(ctx, width, height);

        // Plot function
        ctx.strokeStyle = 'rgba(255, 159, 10, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();

        const points = 1000;
        const xStep = (xmax - xmin) / points;

        let firstPoint = true;
        for (let i = 0; i <= points; i++) {
            const x = xmin + i * xStep;
            try {
                // Simple expression evaluation (for demo - in real app use math.js or similar)
                let y = this.evaluateExpression(expr, x);

                // Convert to canvas coordinates
                const canvasX = (x - xmin) / (xmax - xmin) * width;
                const canvasY = height - (y - (-10)) / (20) * height; // Assuming y range -10 to 10

                if (isFinite(canvasX) && isFinite(canvasY)) {
                    if (firstPoint) {
                        ctx.moveTo(canvasX, canvasY);
                        firstPoint = false;
                    } else {
                        ctx.lineTo(canvasX, canvasY);
                    }
                }
            } catch (e) {
                // Skip points that cause errors
                continue;
            }
        }
        ctx.stroke();
    }

    evaluateExpression(expr, x) {
        // Simple expression evaluator for demonstration
        // In a real app, you would use a proper math expression parser
        try {
            // Replace x with the value and evaluate
            let code = expr.replace(/x/g, x);

            // Allow basic math functions
            code = code.replace(/sin/g, 'Math.sin');
            code = code.replace(/cos/g, 'Math.cos');
            code = code.replace(/tan/g, 'Math.tan');
            code = code.replace(/sqrt/g, 'Math.sqrt');
            code = code.replace(/log/g, 'Math.log');
            code = code.replace(/ln/g, 'Math.log');
            code = code.replace(/exp/g, 'Math.exp');
            code = code.replace(/abs/g, 'Math.abs');
            code = code.replace(/pi/g, 'Math.PI');
            code = code.replace(/e/g, 'Math.E');

            // Use Function constructor to evaluate (be careful with security in real apps!)
            return new Function('return ' + code)();
        } catch (e) {
            throw new Error('Cannot evaluate expression: ' + expr);
        }
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.calculator = new Calculator();
});
