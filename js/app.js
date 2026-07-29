/**
 * Smart Calculator 3D Pro - Main Application Controller
 * Orchestrates 3D WebGL scenes, graph plotter, calculators, converters, and 3D tilt effects.
 */

import { Utils } from './utils.js';
import { StorageManager } from './storage.js';
import { ThemeManager } from './theme.js';
import { CalculatorEngine } from './calculator.js';
import { ConverterEngine } from './converters.js';
import { HistoryManager } from './history.js';
import { ThreeSceneManager } from './three-scene.js';
import { GraphPlotter } from './grapher.js';

class App {
  constructor() {
    this.storage = new StorageManager();
    this.theme = new ThemeManager(this.storage);
    this.calculator = new CalculatorEngine();
    this.converters = new ConverterEngine();
    this.history = new HistoryManager(this.storage);
    this.threeScene = new ThreeSceneManager();
    this.grapher = new GraphPlotter('graphCanvas');

    this.soundEnabled = true;
    this.threeEnabled = true;
    this.activeView = 'dashboard';
  }

  /**
   * Bootstrap Application
   */
  init() {
    console.log('[App] Initializing Smart Calculator 3D Pro...');

    // 1. Initialize core services
    this.theme.init();
    this.history.init();
    this.loadSettings();

    // 2. Launch 3D WebGL Background Scene
    if (this.threeEnabled) {
      try {
        this.threeScene.init('threeCanvasContainer');
      } catch (e) {
        console.warn('[App] WebGL 3D scene fallback:', e);
      }
    }

    // 3. Setup UI Navigation & Views
    this.initViewRouting();
    this.initCalculatorUI();
    this.initGrapherUI();
    this.initConverterUI();
    this.initBaseConverterUI();
    this.initFinancialUI();
    this.initSettingsUI();
    this.bindGlobalKeyboard();
    this.listenToCustomEvents();

    // 4. Initialize 3D Glass Tilt physics
    Utils.init3DTilt('.glass-panel');

    // 5. Render History Stream
    this.history.render();

    // 6. Service Worker Register
    this.registerServiceWorker();

    console.log('[App] 3D Ultra Pro features active.');
  }

  /**
   * View Router & Navigation setup
   */
  initViewRouting() {
    const navItems = Utils.qsa('.nav-item');
    const pageTitle = Utils.qs('#pageTitle');

    const switchView = (mode) => {
      this.activeView = mode;

      navItems.forEach((item) => {
        if (item.getAttribute('data-mode') === mode) item.classList.add('active');
        else item.classList.remove('active');
      });

      const views = Utils.qsa('.view-section');
      views.forEach((view) => {
        if (view.id === `view${mode.charAt(0).toUpperCase() + mode.slice(1)}`) {
          view.classList.add('active-view');
        } else {
          view.classList.remove('active-view');
        }
      });

      const titleMap = {
        dashboard: 'Dashboard',
        standard: 'Standard Calc 3D',
        scientific: 'Scientific Calc',
        graph: '3D Graph Plotter',
        converter: 'Unit Converter',
        base: 'Base (Bin/Hex)',
        financial: 'Financial Loan',
        history: 'History Stream',
        settings: 'Preferences'
      };

      if (pageTitle) {
        pageTitle.innerHTML = `${titleMap[mode] || 'Calculator'} <span class="badge">3D ULTRA</span>`;
      }

      // If switching to Grapher view, re-draw canvas
      if (mode === 'graph') {
        setTimeout(() => {
          this.grapher.init();
        }, 100);
      }
    };

    navItems.forEach((item) => {
      Utils.on(item, 'click', (e) => {
        e.preventDefault();
        const mode = item.getAttribute('data-mode');
        switchView(mode);

        const sidebar = Utils.qs('.app-sidebar');
        if (sidebar) sidebar.classList.remove('mobile-open');
      });
    });

    // Dashboard Launcher Buttons
    const launchers = [
      { id: '#quickLaunchStandard', mode: 'standard' },
      { id: '#quickLaunchScientific', mode: 'scientific' },
      { id: '#quickLaunchGraph', mode: 'graph' },
      { id: '#quickLaunchConverter', mode: 'converter' }
    ];

    launchers.forEach((l) => {
      const btn = Utils.qs(l.id);
      if (btn) Utils.on(btn, 'click', () => switchView(l.mode));
    });

    const sidebarToggle = Utils.qs('#sidebarToggle');
    const appContainer = Utils.qs('.app-container');
    if (sidebarToggle && appContainer) {
      Utils.on(sidebarToggle, 'click', () => {
        appContainer.classList.toggle('sidebar-collapsed');
        const sidebar = Utils.qs('.app-sidebar');
        if (sidebar) sidebar.classList.toggle('mobile-open');
      });
    }

    const themeSelect = Utils.qs('#themeSelect');
    if (themeSelect) {
      themeSelect.value = this.theme.getTheme();
      Utils.on(themeSelect, 'change', (e) => this.theme.applyTheme(e.target.value));
    }
  }

  /**
   * Calculator Keypads Setup
   */
  initCalculatorUI() {
    const stdKeypad = Utils.qs('#stdKeypad');
    if (stdKeypad) {
      Utils.on(stdKeypad, 'click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const key = btn.getAttribute('data-key');
        if (key) this.handleCalcInput(key);
      });
    }

    const sciKeypad = Utils.qs('#sciKeypad');
    if (sciKeypad) {
      Utils.on(sciKeypad, 'click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const key = btn.getAttribute('data-key');
        if (key === 'TOGGLE_ANGLE') {
          const newMode = this.calculator.toggleAngleMode();
          btn.innerText = newMode;
          const tag = Utils.qs('#sciAngleModeTag');
          if (tag) tag.innerText = newMode;
          Utils.showToast(`Angle mode: ${newMode}`, 'info');
        } else if (key) {
          this.handleCalcInput(key);
        }
      });
    }

    const memButtons = Utils.qsa('.mem-btn[data-action]');
    memButtons.forEach((btn) => {
      Utils.on(btn, 'click', () => {
        const action = btn.getAttribute('data-action');
        this.handleMemoryAction(action);
      });
    });
  }

  handleCalcInput(key) {
    let soundType = 'click';
    if (['+', '-', '*', '/', '%'].includes(key)) soundType = 'operator';
    if (key === '=') soundType = 'equals';

    Utils.playClickSound(soundType, this.soundEnabled);

    // Trigger 3D WebGL particle pulse
    if (this.threeScene) this.threeScene.triggerPulse();

    if (key === '=') {
      const calcResult = this.calculator.calculate();
      if (calcResult.success) {
        this.history.addEntry(calcResult.expression, calcResult.result);
      } else {
        Utils.playClickSound('error', this.soundEnabled);
        Utils.showToast('Invalid Math Syntax', 'error');
      }
    } else {
      this.calculator.input(key);
    }

    this.updateCalculatorDisplays();
  }

  handleMemoryAction(action) {
    Utils.playClickSound('operator', this.soundEnabled);

    if (action === 'mc') {
      this.calculator.memoryClear();
      Utils.showToast('Memory Cleared', 'info');
    } else if (action === 'mr') {
      this.calculator.memoryRecall();
      Utils.showToast('Memory Recalled', 'info');
    } else if (action === 'm+') {
      this.calculator.memoryAdd();
      Utils.showToast('Added to Memory', 'success');
    } else if (action === 'm-') {
      this.calculator.memorySubtract();
      Utils.showToast('Subtracted from Memory', 'info');
    }

    this.updateCalculatorDisplays();
  }

  updateCalculatorDisplays() {
    const state = this.calculator.getState();

    const stdExpr = Utils.qs('#stdExpressionDisplay');
    const stdRes = Utils.qs('#stdResultDisplay');
    const stdMem = Utils.qs('#stdMemoryIndicator');

    if (stdExpr) stdExpr.innerText = state.expression;
    if (stdRes) stdRes.innerText = state.displayValue;
    if (stdMem) {
      if (state.hasMemory) stdMem.classList.add('active');
      else stdMem.classList.remove('active');
    }

    const sciExpr = Utils.qs('#sciExpressionDisplay');
    const sciRes = Utils.qs('#sciResultDisplay');
    const sciMem = Utils.qs('#sciMemoryIndicator');

    if (sciExpr) sciExpr.innerText = state.expression;
    if (sciRes) sciRes.innerText = state.displayValue;
    if (sciMem) {
      if (state.hasMemory) sciMem.classList.add('active');
      else sciMem.classList.remove('active');
    }
  }

  /**
   * Function Grapher Plotter UI Controls
   */
  initGrapherUI() {
    const funcInput = Utils.qs('#graphFuncInput');
    const plotBtn = Utils.qs('#plotFuncBtn');
    const resetBtn = Utils.qs('#resetGraphBtn');
    const presetBtns = Utils.qsa('.graph-preset-btn');

    if (plotBtn && funcInput) {
      Utils.on(plotBtn, 'click', () => {
        const expr = funcInput.value;
        this.grapher.setFunction(expr);
        Utils.showToast(`Plotted y = ${expr}`, 'success');
      });
    }

    if (resetBtn) {
      Utils.on(resetBtn, 'click', () => {
        this.grapher.resetView();
      });
    }

    presetBtns.forEach((btn) => {
      Utils.on(btn, 'click', () => {
        const expr = btn.getAttribute('data-expr');
        if (funcInput) funcInput.value = expr;
        this.grapher.setFunction(expr);
      });
    });
  }

  /**
   * Unit Converter Setup
   */
  initConverterUI() {
    const categorySelect = Utils.qs('#categorySelect');
    const fromUnitSelect = Utils.qs('#fromUnitSelect');
    const toUnitSelect = Utils.qs('#toUnitSelect');
    const fromInput = Utils.qs('#fromValueInput');
    const toInput = Utils.qs('#toValueInput');
    const swapBtn = Utils.qs('#swapUnitsBtn');

    if (!categorySelect) return;

    const categories = this.converters.getCategories();
    categorySelect.innerHTML = categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');

    const populateUnits = () => {
      const cat = categorySelect.value;
      const units = this.converters.getCategoryUnits(cat);

      fromUnitSelect.innerHTML = units.map((u) => `<option value="${u.id}">${u.name}</option>`).join('');
      toUnitSelect.innerHTML = units.map((u) => `<option value="${u.id}">${u.name}</option>`).join('');

      if (units.length > 1) toUnitSelect.selectedIndex = 1;
      performConversion();
    };

    const performConversion = () => {
      const val = parseFloat(fromInput.value);
      const cat = categorySelect.value;
      const fromU = fromUnitSelect.value;
      const toU = toUnitSelect.value;

      if (isNaN(val)) {
        toInput.value = '0';
        return;
      }

      const result = this.converters.convert(val, fromU, toU, cat);
      toInput.value = Number(result.toFixed(6));
    };

    Utils.on(categorySelect, 'change', populateUnits);
    Utils.on(fromUnitSelect, 'change', performConversion);
    Utils.on(toUnitSelect, 'change', performConversion);
    Utils.on(fromInput, 'input', performConversion);

    if (swapBtn) {
      Utils.on(swapBtn, 'click', () => {
        const temp = fromUnitSelect.value;
        fromUnitSelect.value = toUnitSelect.value;
        toUnitSelect.value = temp;
        performConversion();
        Utils.playClickSound('click', this.soundEnabled);
      });
    }

    populateUnits();
  }

  /**
   * Base Converter UI (Binary, Hex, Octal, Decimal)
   */
  initBaseConverterUI() {
    const baseInput = Utils.qs('#baseInput');
    const baseResult = Utils.qs('#baseResult');
    const fromBaseSelect = Utils.qs('#fromBaseSelect');
    const toBaseSelect = Utils.qs('#toBaseSelect');

    if (!baseInput) return;

    const updateBase = () => {
      const val = baseInput.value.trim();
      const fromB = fromBaseSelect.value;
      const toB = toBaseSelect.value;

      const res = this.converters.convertBase(val, fromB, toB);
      if (baseResult) baseResult.value = res;
    };

    Utils.on(baseInput, 'input', updateBase);
    Utils.on(fromBaseSelect, 'change', updateBase);
    Utils.on(toBaseSelect, 'change', updateBase);

    updateBase();
  }

  /**
   * Financial Loan Calculator UI
   */
  initFinancialUI() {
    const amount = Utils.qs('#loanAmount');
    const rate = Utils.qs('#loanRate');
    const term = Utils.qs('#loanTerm');

    const mResult = Utils.qs('#monthlyPaymentResult');
    const iResult = Utils.qs('#totalInterestResult');
    const rResult = Utils.qs('#totalRepaymentResult');

    if (!amount) return;

    const updateLoan = () => {
      const p = parseFloat(amount.value);
      const r = parseFloat(rate.value);
      const t = parseFloat(term.value);

      const res = this.converters.calculateLoan(p, r, t);

      if (mResult) mResult.innerText = `$${Utils.formatNumber(res.monthlyPayment, 2)}`;
      if (iResult) iResult.innerText = `$${Utils.formatNumber(res.totalInterest, 2)}`;
      if (rResult) rResult.innerText = `$${Utils.formatNumber(res.totalPayment, 2)}`;
    };

    Utils.on(amount, 'input', updateLoan);
    Utils.on(rate, 'input', updateLoan);
    Utils.on(term, 'input', updateLoan);

    updateLoan();
  }

  /**
   * Settings UI Manager
   */
  initSettingsUI() {
    const precisionSelect = Utils.qs('#precisionSelect');
    const soundToggle = Utils.qs('#soundToggle');
    const threeToggle = Utils.qs('#threeToggle');
    const resetStorageBtn = Utils.qs('#resetStorageBtn');
    const clearHistoryBtn = Utils.qs('#clearHistoryBtn');

    if (precisionSelect) {
      precisionSelect.value = this.calculator.precision;
      Utils.on(precisionSelect, 'change', (e) => {
        const val = parseInt(e.target.value, 10);
        this.calculator.precision = val;
        this.storage.set('calc_precision', val);
        Utils.showToast(`Precision set to ${val} decimals`, 'success');
      });
    }

    if (soundToggle) {
      soundToggle.checked = this.soundEnabled;
      Utils.on(soundToggle, 'change', (e) => {
        this.soundEnabled = e.target.checked;
        this.storage.set('sound_enabled', this.soundEnabled);
        Utils.showToast(`Key audio ${this.soundEnabled ? 'enabled' : 'disabled'}`, 'info');
      });
    }

    if (threeToggle) {
      threeToggle.checked = this.threeEnabled;
      Utils.on(threeToggle, 'change', (e) => {
        this.threeEnabled = e.target.checked;
        this.storage.set('three_enabled', this.threeEnabled);
        const container = Utils.qs('#threeCanvasContainer');
        if (container) container.style.display = this.threeEnabled ? 'block' : 'none';
      });
    }

    if (resetStorageBtn) {
      Utils.on(resetStorageBtn, 'click', () => {
        if (confirm('Reset all saved application data and history?')) {
          this.storage.clearNamespace();
          location.reload();
        }
      });
    }

    if (clearHistoryBtn) {
      Utils.on(clearHistoryBtn, 'click', () => this.history.clearHistory());
    }
  }

  loadSettings() {
    this.calculator.precision = this.storage.get('calc_precision', 8);
    this.soundEnabled = this.storage.get('sound_enabled', true);
    this.threeEnabled = this.storage.get('three_enabled', true);
  }

  bindGlobalKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      const key = e.key;
      if (key >= '0' && key <= '9') this.handleCalcInput(key);
      else if (['+', '-', '*', '/', '.', '(', ')'].includes(key)) this.handleCalcInput(key);
      else if (key === 'Enter' || key === '=') { e.preventDefault(); this.handleCalcInput('='); }
      else if (key === 'Backspace') this.handleCalcInput('BACKSPACE');
      else if (key === 'Escape') this.handleCalcInput('AC');
    });
  }

  listenToCustomEvents() {
    window.addEventListener('loadHistoryResult', (e) => {
      if (e.detail && e.detail.value) {
        this.calculator.input(e.detail.value);
        this.updateCalculatorDisplays();
      }
    });

    window.addEventListener('loadHistoryExpression', (e) => {
      if (e.detail && e.detail.expression) {
        this.calculator.expression = e.detail.expression;
        this.calculator.updateDisplay();
        this.updateCalculatorDisplays();
      }
    });

    const shortcutsBtn = Utils.qs('#shortcutsBtn');
    if (shortcutsBtn) {
      Utils.on(shortcutsBtn, 'click', (e) => {
        e.preventDefault();
        alert('⌨️ Keyboard Shortcuts:\n\n• 0-9 : Digits\n• + - * / : Operators\n• Enter / = : Calculate\n• Backspace : Delete character\n• Escape : Clear All');
      });
    }
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch(() => {});
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
