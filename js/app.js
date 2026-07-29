/**
 * Smart Calculator Pro - Main Application Controller
 * Connects UI views, calculators, converters, history, settings, and physical keyboard bindings.
 */

import { Utils } from './utils.js';
import { StorageManager } from './storage.js';
import { ThemeManager } from './theme.js';
import { CalculatorEngine } from './calculator.js';
import { ConverterEngine } from './converters.js';
import { HistoryManager } from './history.js';

class App {
  constructor() {
    this.storage = new StorageManager();
    this.theme = new ThemeManager(this.storage);
    this.calculator = new CalculatorEngine();
    this.converters = new ConverterEngine();
    this.history = new HistoryManager(this.storage);

    this.soundEnabled = true;
    this.activeView = 'dashboard';
  }

  /**
   * Application Bootstrap Initialization
   */
  init() {
    console.log('[App] Initializing Smart Calculator Pro Application...');

    // Initialize core services
    this.theme.init();
    this.history.init();

    // Load saved settings preferences
    this.loadSettings();

    // Setup UI view routing & event listeners
    this.initViewRouting();
    this.initCalculatorUI();
    this.initConverterUI();
    this.initSettingsUI();
    this.bindGlobalKeyboard();
    this.listenToCustomEvents();

    // Render initial history state
    this.history.render();

    // Register Service Worker
    this.registerServiceWorker();

    console.log('[App] Smart Calculator Pro is active & ready.');
  }

  /**
   * View Router Setup
   */
  initViewRouting() {
    const navItems = Utils.qsa('.nav-item');
    const pageTitle = Utils.qs('#pageTitle');

    const switchView = (mode) => {
      this.activeView = mode;

      // Update Nav active item
      navItems.forEach((item) => {
        if (item.getAttribute('data-mode') === mode) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      });

      // Update View Sections visibility
      const views = Utils.qsa('.view-section');
      views.forEach((view) => {
        if (view.id === `view${mode.charAt(0).toUpperCase() + mode.slice(1)}`) {
          view.classList.add('active-view');
        } else {
          view.classList.remove('active-view');
        }
      });

      // Update Page Title
      const titleMap = {
        dashboard: 'Dashboard',
        standard: 'Standard Calculator',
        scientific: 'Scientific Calculator',
        converter: 'Unit Converter',
        history: 'History Log',
        settings: 'Settings'
      };

      if (pageTitle) {
        pageTitle.innerHTML = `${titleMap[mode] || 'Calculator'} <span class="badge">PRO</span>`;
      }
    };

    // Sidebar navigation click handler
    navItems.forEach((item) => {
      Utils.on(item, 'click', (e) => {
        e.preventDefault();
        const mode = item.getAttribute('data-mode');
        switchView(mode);

        // Auto close mobile drawer on view change
        const sidebar = Utils.qs('.app-sidebar');
        if (sidebar) sidebar.classList.remove('mobile-open');
      });
    });

    // Dashboard quick launch card buttons
    const quickLaunchStd = Utils.qs('#quickLaunchStandard');
    if (quickLaunchStd) Utils.on(quickLaunchStd, 'click', () => switchView('standard'));

    const quickLaunchSci = Utils.qs('#quickLaunchScientific');
    if (quickLaunchSci) Utils.on(quickLaunchSci, 'click', () => switchView('scientific'));

    const quickLaunchConv = Utils.qs('#quickLaunchConverter');
    if (quickLaunchConv) Utils.on(quickLaunchConv, 'click', () => switchView('converter'));

    // Sidebar collapse toggle button
    const sidebarToggle = Utils.qs('#sidebarToggle');
    const appContainer = Utils.qs('.app-container');
    if (sidebarToggle && appContainer) {
      Utils.on(sidebarToggle, 'click', () => {
        appContainer.classList.toggle('sidebar-collapsed');
        const sidebar = Utils.qs('.app-sidebar');
        if (sidebar) sidebar.classList.toggle('mobile-open');
      });
    }

    // Theme selector dropdown
    const themeSelect = Utils.qs('#themeSelect');
    if (themeSelect) {
      themeSelect.value = this.theme.getTheme();
      Utils.on(themeSelect, 'change', (e) => this.theme.applyTheme(e.target.value));
    }
  }

  /**
   * Calculator Keypads & Display Updates
   */
  initCalculatorUI() {
    // Standard Keypad
    const stdKeypad = Utils.qs('#stdKeypad');
    if (stdKeypad) {
      Utils.on(stdKeypad, 'click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const key = btn.getAttribute('data-key');
        if (key) this.handleCalcInput(key);
      });
    }

    // Scientific Keypad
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

    // Memory Bar buttons
    const memButtons = Utils.qsa('.mem-btn[data-action]');
    memButtons.forEach((btn) => {
      Utils.on(btn, 'click', () => {
        const action = btn.getAttribute('data-action');
        this.handleMemoryAction(action);
      });
    });
  }

  /**
   * Handle key input into calculator engine and update UI
   * @param {string} key 
   */
  handleCalcInput(key) {
    Utils.playClickSound(this.soundEnabled);

    if (key === '=') {
      const calcResult = this.calculator.calculate();
      if (calcResult.success) {
        this.history.addEntry(calcResult.expression, calcResult.result);
      } else {
        Utils.showToast('Invalid Math Syntax', 'error');
      }
    } else {
      this.calculator.input(key);
    }

    this.updateCalculatorDisplays();
  }

  /**
   * Memory actions processor (MC, MR, M+, M-)
   * @param {string} action 
   */
  handleMemoryAction(action) {
    Utils.playClickSound(this.soundEnabled);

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

  /**
   * Synchronize displays for standard & scientific view screens
   */
  updateCalculatorDisplays() {
    const state = this.calculator.getState();

    // Standard displays
    const stdExpr = Utils.qs('#stdExpressionDisplay');
    const stdRes = Utils.qs('#stdResultDisplay');
    const stdMem = Utils.qs('#stdMemoryIndicator');

    if (stdExpr) stdExpr.innerText = state.expression;
    if (stdRes) stdRes.innerText = state.displayValue;
    if (stdMem) {
      if (state.hasMemory) stdMem.classList.add('active');
      else stdMem.classList.remove('active');
    }

    // Scientific displays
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
   * Unit Converter Interface Setup
   */
  initConverterUI() {
    const categorySelect = Utils.qs('#categorySelect');
    const fromUnitSelect = Utils.qs('#fromUnitSelect');
    const toUnitSelect = Utils.qs('#toUnitSelect');
    const fromInput = Utils.qs('#fromValueInput');
    const toInput = Utils.qs('#toValueInput');
    const swapBtn = Utils.qs('#swapUnitsBtn');

    if (!categorySelect) return;

    // Populate Categories
    const categories = this.converters.getCategories();
    categorySelect.innerHTML = categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');

    const populateUnits = () => {
      const cat = categorySelect.value;
      const units = this.converters.getCategoryUnits(cat);

      fromUnitSelect.innerHTML = units.map((u) => `<option value="${u.id}">${u.name}</option>`).join('');
      toUnitSelect.innerHTML = units.map((u) => `<option value="${u.id}">${u.name}</option>`).join('');

      if (units.length > 1) {
        toUnitSelect.selectedIndex = 1;
      }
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
        Utils.playClickSound(this.soundEnabled);
      });
    }

    populateUnits();
  }

  /**
   * Settings Preferences Manager Setup
   */
  initSettingsUI() {
    const precisionSelect = Utils.qs('#precisionSelect');
    const soundToggle = Utils.qs('#soundToggle');
    const resetStorageBtn = Utils.qs('#resetStorageBtn');
    const clearHistoryBtn = Utils.qs('#clearHistoryBtn');

    if (precisionSelect) {
      precisionSelect.value = this.calculator.precision;
      Utils.on(precisionSelect, 'change', (e) => {
        const val = parseInt(e.target.value, 10);
        this.calculator.precision = val;
        this.storage.set('calc_precision', val);
        Utils.showToast(`Precision updated to ${val} decimals`, 'success');
      });
    }

    if (soundToggle) {
      soundToggle.checked = this.soundEnabled;
      Utils.on(soundToggle, 'change', (e) => {
        this.soundEnabled = e.target.checked;
        this.storage.set('sound_enabled', this.soundEnabled);
        Utils.showToast(`Sound click feedback ${this.soundEnabled ? 'enabled' : 'disabled'}`, 'info');
      });
    }

    if (resetStorageBtn) {
      Utils.on(resetStorageBtn, 'click', () => {
        if (confirm('Are you sure you want to reset all preferences and history data?')) {
          this.storage.clearNamespace();
          location.reload();
        }
      });
    }

    if (clearHistoryBtn) {
      Utils.on(clearHistoryBtn, 'click', () => {
        this.history.clearHistory();
      });
    }
  }

  /**
   * Load stored settings
   */
  loadSettings() {
    const savedPrecision = this.storage.get('calc_precision', 8);
    this.calculator.precision = savedPrecision;

    const savedSound = this.storage.get('sound_enabled', true);
    this.soundEnabled = savedSound;
  }

  /**
   * Physical Keyboard Event Binding
   */
  bindGlobalKeyboard() {
    document.addEventListener('keydown', (e) => {
      // Ignore keybindings if user is typing inside input boxes
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        return;
      }

      const key = e.key;

      if (key >= '0' && key <= '9') {
        this.handleCalcInput(key);
      } else if (['+', '-', '*', '/', '.', '(', ')'].includes(key)) {
        this.handleCalcInput(key);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        this.handleCalcInput('=');
      } else if (key === 'Backspace') {
        this.handleCalcInput('BACKSPACE');
      } else if (key === 'Escape') {
        this.handleCalcInput('AC');
      } else if (key === '%') {
        this.handleCalcInput('%');
      }
    });
  }

  /**
   * Listen for custom events dispatched across application
   */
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
        alert('⌨️ Keyboard Shortcuts:\n\n• 0-9 : Digit inputs\n• + - * / : Basic Operators\n• Enter / = : Calculate\n• Backspace : Delete character\n• Escape : Clear All (AC)\n• ( ) : Parentheses');
      });
    }
  }

  /**
   * PWA Service Worker Registration
   */
  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js')
          .then((registration) => {
            console.log('[App] ServiceWorker registered with scope:', registration.scope);
          })
          .catch((error) => {
            console.warn('[App] ServiceWorker registration failed:', error);
          });
      });
    }
  }
}

// Launch application on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
