/**
 * Smart Calculator Pro - Utility Library
 * Modular helper utilities for DOM manipulation, formatting, audio feedback, and toasts.
 */

export const Utils = {
  /**
   * Safely query single DOM element
   * @param {string} selector 
   * @param {Element} [context=document] 
   * @returns {Element|null}
   */
  qs(selector, context = document) {
    return context.querySelector(selector);
  },

  /**
   * Safely query all matching DOM elements
   * @param {string} selector 
   * @param {Element} [context=document] 
   * @returns {NodeListOf<Element>}
   */
  qsa(selector, context = document) {
    return context.querySelectorAll(selector);
  },

  /**
   * Add event listener with wrapper
   * @param {Element} element 
   * @param {string} event 
   * @param {Function} handler 
   * @param {Object} [options={}] 
   */
  on(element, event, handler, options = {}) {
    if (element) {
      element.addEventListener(event, handler, options);
    }
  },

  /**
   * Format numbers with locale comma separators and precision control
   * @param {number|string} value 
   * @param {number} [maxDecimals=8] 
   * @returns {string}
   */
  formatNumber(value, maxDecimals = 8) {
    if (value === null || value === undefined || value === '') return '0';
    const num = Number(value);
    if (isNaN(num)) return String(value);

    // If exponential notation required for extreme values
    if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
      return num.toExponential(6);
    }
    
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: maxDecimals
    }).format(num);
  },

  /**
   * Debounce function execution
   * @param {Function} func 
   * @param {number} delay 
   * @returns {Function}
   */
  debounce(func, delay = 250) {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  },

  /**
   * Copy text string to system clipboard
   * @param {string} text 
   * @returns {Promise<boolean>}
   */
  async copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textarea);
        return success;
      }
    } catch (err) {
      console.error('[Utils] Copy to clipboard failed:', err);
      return false;
    }
  },

  /**
   * Display temporary toast message overlay
   * @param {string} message 
   * @param {string} [type='info'] 'info' | 'success' | 'warning' | 'error'
   * @param {number} [duration=3000] 
   */
  showToast(message, type = 'info', duration = 3000) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type} animate-fade-in`;
    
    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-triangle-exclamation';
    if (type === 'warning') iconClass = 'fa-circle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  /**
   * Synthesize tactile audio click using Web Audio API
   * @param {boolean} [enabled=true] 
   */
  playClickSound(enabled = true) {
    if (!enabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    } catch (e) {
      // Audio context policy fallback
    }
  }
};
