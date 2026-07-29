/**
 * Smart Calculator Pro - Comprehensive Calculator Engine
 * Handles Standard & Scientific math evaluation, memory registers, and expression history.
 */

export class CalculatorEngine {
  constructor() {
    this.expression = '';
    this.displayValue = '0';
    this.previousExpression = '';
    this.lastResult = null;
    this.isEvaluated = false;
    this.angleMode = 'DEG'; // 'DEG' or 'RAD'
    this.precision = 8;
    this.memory = 0;
  }

  /**
   * Set Angle Mode ('DEG' | 'RAD')
   * @param {string} mode 
   */
  setAngleMode(mode) {
    if (mode === 'DEG' || mode === 'RAD') {
      this.angleMode = mode;
    }
  }

  /**
   * Toggle Angle Mode between DEG and RAD
   * @returns {string}
   */
  toggleAngleMode() {
    this.angleMode = this.angleMode === 'DEG' ? 'RAD' : 'DEG';
    return this.angleMode;
  }

  /**
   * Input character/token into expression
   * @param {string} token 
   */
  input(token) {
    if (this.isEvaluated && !this.isOperator(token)) {
      // Clear previous result if user types a new number after evaluation
      this.expression = '';
      this.displayValue = '0';
      this.isEvaluated = false;
    } else if (this.isEvaluated && this.isOperator(token)) {
      // Continue calculations with last result
      this.isEvaluated = false;
    }

    if (token === 'AC') {
      this.clearAll();
      return;
    }

    if (token === 'C') {
      this.clearCurrent();
      return;
    }

    if (token === 'BACKSPACE') {
      this.backspace();
      return;
    }

    if (token === '±') {
      this.toggleSign();
      return;
    }

    if (token === '%') {
      this.applyPercentage();
      return;
    }

    // Handle decimal point checks
    if (token === '.') {
      const lastToken = this.getLastNumberSegment();
      if (lastToken.includes('.')) return; // Prevent double decimal points in single number
    }

    // Prevent duplicate operators e.g. "++" or "*/"
    if (this.isOperator(token)) {
      const lastChar = this.expression.trim().slice(-1);
      if (this.isOperator(lastChar) && token !== '(' && token !== ')') {
        this.expression = this.expression.slice(0, -1) + token;
        this.updateDisplay();
        return;
      }
    }

    // Handle special functions insertion
    if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'sqrt', 'cbrt'].includes(token)) {
      this.expression += `${token}(`;
    } else if (token === 'π') {
      this.expression += 'π';
    } else if (token === 'e') {
      this.expression += 'e';
    } else if (token === 'φ') {
      this.expression += 'φ';
    } else if (token === 'x²') {
      this.expression += '^2';
    } else if (token === 'x³') {
      this.expression += '^3';
    } else if (token === '1/x') {
      this.expression += '1/(';
    } else if (token === '10^x') {
      this.expression += '10^(';
    } else if (token === 'e^x') {
      this.expression += 'e^(';
    } else if (token === 'x!') {
      this.expression += '!';
    } else {
      this.expression += token;
    }

    this.updateDisplay();
  }

  /**
   * Helper: Check if token is basic operator
   * @param {string} char 
   * @returns {boolean}
   */
  isOperator(char) {
    return ['+', '-', '*', '/', '×', '÷', '^'].includes(char);
  }

  /**
   * Get last number sequence in expression
   * @returns {string}
   */
  getLastNumberSegment() {
    const tokens = this.expression.split(/[\+\-\*\/\(\)\^]/);
    return tokens[tokens.length - 1] || '';
  }

  /**
   * Reset all state
   */
  clearAll() {
    this.expression = '';
    this.displayValue = '0';
    this.previousExpression = '';
    this.lastResult = null;
    this.isEvaluated = false;
  }

  /**
   * Clear current input line
   */
  clearCurrent() {
    this.expression = '';
    this.displayValue = '0';
  }

  /**
   * Delete last typed character
   */
  backspace() {
    if (this.isEvaluated) {
      this.clearAll();
      return;
    }
    if (this.expression.length > 0) {
      // Check for multi-char function names ending e.g. "sin("
      const funcMatch = this.expression.match(/(sin\(|cos\(|tan\(|asin\(|acos\(|atan\(|log\(|ln\(|sqrt\(|cbrt\()$/);
      if (funcMatch) {
        this.expression = this.expression.slice(0, -funcMatch[0].length);
      } else {
        this.expression = this.expression.slice(0, -1);
      }
    }
    this.updateDisplay();
  }

  /**
   * Toggle sign of current expression or number segment
   */
  toggleSign() {
    if (this.expression === '' || this.expression === '0') return;

    if (this.expression.startsWith('-(') && this.expression.endsWith(')')) {
      this.expression = this.expression.slice(2, -1);
    } else if (this.expression.startsWith('-')) {
      this.expression = this.expression.slice(1);
    } else {
      this.expression = `-(${this.expression})`;
    }
    this.updateDisplay();
  }

  /**
   * Apply percentage calculation
   */
  applyPercentage() {
    if (!this.expression) return;
    try {
      const res = this.evaluateExpression(this.expression);
      if (typeof res === 'number' && !isNaN(res)) {
        const val = res / 100;
        this.expression = String(val);
        this.displayValue = String(val);
        this.isEvaluated = true;
      }
    } catch (e) {
      // Silent catch
    }
  }

  /**
   * Update display text value from expression
   */
  updateDisplay() {
    this.displayValue = this.expression || '0';
  }

  /**
   * Safely evaluate expression and return result object
   * @returns {Object} { success: boolean, result: string, expression: string }
   */
  calculate() {
    if (!this.expression) {
      return { success: false, result: '0', expression: '' };
    }

    try {
      const resultNum = this.evaluateExpression(this.expression);

      if (typeof resultNum !== 'number' || isNaN(resultNum) || !isFinite(resultNum)) {
        throw new Error('Invalid Result');
      }

      // Format result with user precision
      const roundedResult = Number(resultNum.toFixed(this.precision));
      const formattedStr = String(roundedResult);

      this.previousExpression = this.expression;
      this.lastResult = roundedResult;
      this.expression = formattedStr;
      this.displayValue = formattedStr;
      this.isEvaluated = true;

      return {
        success: true,
        result: formattedStr,
        expression: this.previousExpression,
        numericResult: roundedResult
      };

    } catch (err) {
      console.warn('[CalculatorEngine] Calculation Error:', err.message);
      this.displayValue = 'Error';
      this.isEvaluated = true;
      return {
        success: false,
        result: 'Error',
        expression: this.expression
      };
    }
  }

  /**
   * Core Mathematical Parser & Evaluator
   * @param {string} expr 
   * @returns {number}
   */
  evaluateExpression(expr) {
    let sanitized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, `(${Math.PI})`)
      .replace(/e/g, `(${Math.E})`)
      .replace(/φ/g, `(${1.618033988749895})`);

    // Handle factorial syntax: e.g. "5!" -> "factorial(5)"
    sanitized = sanitized.replace(/(\d+(\.\d+)?|\([^)]+\))!/g, (match, p1) => {
      return `this._factorial(${p1})`;
    });

    // Handle percentage token inside expressions
    sanitized = sanitized.replace(/%/g, '/100');

    // Replace trigonometric and logarithmic functions with internal calls
    const isDeg = this.angleMode === 'DEG';
    const toRad = (val) => isDeg ? (val * Math.PI) / 180 : val;
    const fromRad = (val) => isDeg ? (val * 180) / Math.PI : val;

    const scope = {
      sin: (x) => Math.sin(toRad(x)),
      cos: (x) => Math.cos(toRad(x)),
      tan: (x) => Math.tan(toRad(x)),
      asin: (x) => fromRad(Math.asin(x)),
      acos: (x) => fromRad(Math.acos(x)),
      atan: (x) => fromRad(Math.atan(x)),
      log: (x) => Math.log10(x),
      ln: (x) => Math.log(x),
      sqrt: (x) => Math.sqrt(x),
      cbrt: (x) => Math.cbrt(x),
      _factorial: (n) => this.factorial(n)
    };

    // Replace '^' power operator with Math.pow
    sanitized = this.parsePowers(sanitized);

    // Evaluate using Function constructor with scope isolation
    const keys = Object.keys(scope);
    const values = Object.values(scope);
    const evalFunc = new Function(...keys, `return (${sanitized});`);
    return evalFunc(...values);
  }

  /**
   * Helper: Replace 'a^b' expressions with Math.pow(a,b)
   * @param {string} expr 
   * @returns {string}
   */
  parsePowers(expr) {
    while (expr.includes('^')) {
      expr = expr.replace(/([0-9\.]+|\([^\(\)]+\))\s*\^\s*([0-9\.]+|\([^\(\)]+\))/, 'Math.pow($1, $2)');
    }
    return expr;
  }

  /**
   * Factorial calculation function
   * @param {number} n 
   * @returns {number}
   */
  factorial(n) {
    const num = Math.floor(n);
    if (num < 0) return NaN;
    if (num === 0 || num === 1) return 1;
    let res = 1;
    for (let i = 2; i <= num; i++) {
      res *= i;
      if (!isFinite(res)) break;
    }
    return res;
  }

  /* Memory Register Functions */
  memoryClear() {
    this.memory = 0;
  }

  memoryRecall() {
    this.expression = String(this.memory);
    this.updateDisplay();
  }

  memoryAdd() {
    try {
      const val = this.evaluateExpression(this.expression || '0');
      if (!isNaN(val)) this.memory += val;
    } catch (e) {}
  }

  memorySubtract() {
    try {
      const val = this.evaluateExpression(this.expression || '0');
      if (!isNaN(val)) this.memory -= val;
    } catch (e) {}
  }

  /**
   * Get UI Display state
   * @returns {Object}
   */
  getState() {
    return {
      expression: this.expression,
      displayValue: this.displayValue,
      previousExpression: this.previousExpression,
      angleMode: this.angleMode,
      hasMemory: this.memory !== 0,
      memoryValue: this.memory
    };
  }
}
