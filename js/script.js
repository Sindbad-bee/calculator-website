/* Calculator Logic - iPhone Style with Casio Functions */

class Calculator {
    constructor() {
        this.displayValue = '0';
        this.firstOperand = null;
        this.waitingForSecondOperand = false;
        this.operator = null;
        this.history = [];
        this.settings = {
            historyEnabled: true,
            scientificMode: false,
            casioVersion: 'fx-991EX', // Default Casio version
            angleMode: 'deg' // Default angle mode: degrees
        };

        // Bind event listeners
        this.init();
    }

    init() {
        // Get DOM elements
        this.historyDisplay = document.getElementById('history-display');
        this.currentDisplay = document.getElementById('current-display');
        this.settingsBtn = document.getElementById('settings-btn');
        this.settingsModal = document.getElementById('settings-modal');
        this.settingsContent = document.getElementById('settings-content');
        this.historyToggle = document.getElementById('history-toggle');
        this.scientificToggle = document.getElementById('scientific-toggle');
        this.casioVersionSelect = document.getElementById('casio-version');
        this.angleModeSelect = document.getElementById('angle-mode');
        this.clearHistoryBtn = document.getElementById('clear-history');
        this.saveSettingsBtn = document.getElementById('save-settings');
        this.cancelSettingsBtn = document.getElementById('cancel-settings');

        // Initialize display
        this.updateDisplay();

        // Load settings from localStorage
        this.loadSettings();

        // Add event listeners
        this.addEventListeners();

        // Initialize scientific row visibility
        this.updateScientificVisibility();
    }

    addEventListeners() {
        // Settings button
        this.settingsBtn.addEventListener('click', () => {
            this.openSettings();
        });

        // Settings modal events
        this.historyToggle.addEventListener('change', (e) => {
            this.settings.historyEnabled = e.target.checked;
        });

        this.scientificToggle.addEventListener('change', (e) => {
            this.settings.scientificMode = e.target.checked;
            this.updateScientificVisibility();
        });

        this.casioVersionSelect.addEventListener('change', (e) => {
            this.settings.casioVersion = e.target.value;
        });

        this.angleModeSelect.addEventListener('change', (e) => {
            this.settings.angleMode = e.target.value;
        });

        this.clearHistoryBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear calculation history?')) {
                this.history = [];
                this.updateHistoryDisplay();
                this.saveSettings();
            }
        });

        this.saveSettingsBtn.addEventListener('click', () => {
            this.saveSettings();
            this.closeSettings();
        });

        this.cancelSettingsBtn.addEventListener('click', () => {
            this.closeSettings();
        });

        // Close modal when clicking outside
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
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
                case '-':
                case '*':
                case '/':
                    this.handleOperator(e.key);
                    break;
                case 'Enter':
                case '=':
                    this.evaluate();
                    break;
                case 'Backspace':
                    this.backspace();
                    break;
                case 'Escape':
                    this.clear();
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
                    case 'operator':
                        // Map action to operator symbol
                        let operatorSymbol;
                        switch (action) {
                            case 'add':
                                operatorSymbol = '+';
                                break;
                            case 'subtract':
                                operatorSymbol = '-';
                                break;
                            case 'multiply':
                                operatorSymbol = '*';
                                break;
                            case 'divide':
                                operatorSymbol = '/';
                                break;
                            case 'power':
                                operatorSymbol = '^';
                                break;
                            case 'mod':
                                operatorSymbol = '%';
                                break;
                            default:
                                operatorSymbol = action; // fallback
                        }
                        this.handleOperator(operatorSymbol);
                        break;
                    case 'equals':
                        this.evaluate();
                        break;
                    case 'clear':
                        this.clear();
                        break;
                    case 'delete':
                        this.backspace();
                        break;
                    case 'percent':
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
                }
            });
        });
    }

    // Display updates
    updateDisplay() {
        // Check if displayValue is not a number (like 'Error')
        if (isNaN(parseFloat(this.displayValue))) {
            this.currentDisplay.textContent = this.displayValue;
        } else {
            // Remove trailing zeros after decimal point for display
            const displayValue = parseFloat(this.displayValue).toString();
            this.currentDisplay.textContent = displayValue || '0';
        }

        // Update history display if enabled
        if (this.settings.historyEnabled) {
            this.updateHistoryDisplay();
        } else {
            this.historyDisplay.textContent = '';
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
        } else {
            this.displayValue = this.displayValue === '0' ? digit : this.displayValue + digit;
        }
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.waitingForSecondOperand) {
            this.displayValue = '0.';
            this.waitingForSecondOperand = false;
            this.updateDisplay();
            return;
        }

        if (!this.displayValue.includes('.')) {
            this.displayValue += '.';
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
        }

        this.waitingForSecondOperand = true;
        this.operator = nextOperator;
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
        this.updateDisplay();
    }

    clear() {
        this.displayValue = '0';
        this.firstOperand = null;
        this.waitingForSecondOperand = false;
        this.operator = null;
        this.updateDisplay();
    }

    backspace() {
        if (this.waitingForSecondOperand) return;
        this.displayValue = this.displayValue.length > 1 ?
            this.displayValue.slice(0, -1) : '0';
        this.updateDisplay();
    }

    toggleSign() {
        if (this.displayValue === '0') return;
        this.displayValue = (parseFloat(this.displayValue) * -1).toString();
        this.updateDisplay();
    }

    handlePercent() {
        if (this.waitingForSecondOperand) return;
        this.displayValue = (parseFloat(this.displayValue) / 100).toString();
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
            case 'power':
                // For x^y, we need to treat this as an operator, not a function
                // But since it's on the scientific keypad, we'll handle it as y^x where x is current value, y is next input
                // For now, we'll treat it as x^2 as a simplification, or we could make it work like the power operator
                // Let's implement it as x^2 for simplicity, matching the x^2 button functionality
                result = Math.pow(value, 2);
                break;
            case 'factorial':
                if (!Number.isInteger(value) || value < 0) {
                    this.displayValue = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = this.factorial(Math.floor(value));
                break;
            case 'exp':
                result = Math.exp(value);
                break;
            case 'mod':
                // Modulo operation needs two values, so we'll treat it as an operator
                // For now, we'll calculate value % 100 as a common modulus operation
                // Or we could make it work like the % operator
                result = value % 100;
                break;
            case 'ans':
                // Ans would recall the last answer from history
                if (this.history.length > 0) {
                    this.displayValue = this.history[this.history.length - 1].result.toString();
                    this.updateDisplay();
                    return;
                }
                break;
            default:
                return;
        }

        if (result !== undefined) {
            this.displayValue = String(result);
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
                return degrees; // Already in radians
            case 'grad':
                return degrees * Math.PI / 200; // 400 gradians = 2π radians
            default:
                return degrees * Math.PI / 180; // Default to degrees
        }
    }

    toDegrees(radians) {
        switch (this.settings.angleMode) {
            case 'deg':
                return radians; // Already in degrees
            case 'rad':
                return radians * 180 / Math.PI;
            case 'grad':
                return radians * 200 / Math.PI; // Convert radians to gradians
            default:
                return radians; // Default to degrees (no conversion)
        }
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
        const savedSettings = localStorage.getItem('calculatorSettings');
        if (savedSettings) {
            try {
                this.settings = JSON.parse(savedSettings);
            } catch (e) {
                console.error('Failed to parse settings:', e);
            }
        }

        // Apply loaded settings
        this.historyToggle.checked = this.settings.historyEnabled;
        this.scientificToggle.checked = this.settings.scientificMode;
        this.casioVersionSelect.value = this.settings.casioVersion;
        this.angleModeSelect.value = this.settings.angleMode || 'deg';
        this.updateScientificVisibility();
        this.updateHistoryDisplay();
    }

    saveSettings() {
        localStorage.setItem('calculatorSettings', JSON.stringify(this.settings));
    }

    openSettings() {
        this.settingsModal.classList.add('active');
        // Sync UI with current settings
        this.historyToggle.checked = this.settings.historyEnabled;
        this.scientificToggle.checked = this.settings.scientificMode;
        this.casioVersionSelect.value = this.settings.casioVersion;
        this.angleModeSelect.value = this.settings.angleMode;
    }

    closeSettings() {
        this.settingsModal.classList.remove('active');
    }

    updateScientificVisibility() {
        const scientificRows = document.querySelectorAll('.scientific-row');
        scientificRows.forEach(row => {
            if (this.settings.scientificMode) {
                row.style.display = 'flex';
            } else {
                row.style.display = 'none';
            }
        });
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.calculator = new Calculator();
});