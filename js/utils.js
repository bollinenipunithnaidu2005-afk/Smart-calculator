/**
 * Smart Calculator 3D Pro - Utility Library
 * Includes 3D tilt interaction, synthesized audio engine, toasts, and clipboard helpers.
 */

export const Utils = {
  qs(selector, context = document) {
    return context.querySelector(selector);
  },

  qsa(selector, context = document) {
    return context.querySelectorAll(selector);
  },

  on(element, event, handler, options = {}) {
    if (element) {
      element.addEventListener(event, handler, options);
    }
  },

  formatNumber(value, maxDecimals = 8) {
    if (value === null || value === undefined || value === '') return '0';
    const num = Number(value);
    if (isNaN(num)) return String(value);

    if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
      return num.toExponential(6);
    }
    
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: maxDecimals
    }).format(num);
  },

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
      return false;
    }
  },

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
   * Synthesize tactile 3D audio sound effects for keypresses and calculations
   * @param {string} [type='click'] 'click' | 'operator' | 'equals' | 'error'
   * @param {boolean} [enabled=true] 
   */
  playClickSound(type = 'click', enabled = true) {
    if (!enabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      let freq = 800;
      let duration = 0.03;

      if (type === 'operator') {
        freq = 1200;
        duration = 0.04;
      } else if (type === 'equals') {
        freq = 1500;
        duration = 0.08;
      } else if (type === 'error') {
        freq = 250;
        duration = 0.12;
      }

      osc.type = type === 'equals' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (type === 'equals') {
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + duration);
      } else {
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + duration);
      }

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  },

  /**
   * Attach 3D tilt interaction physics to glass elements
   * @param {string} selector 
   */
  init3DTilt(selector = '.glass-panel') {
    const cards = Utils.qsa(selector);

    cards.forEach((card) => {
      Utils.on(card, 'mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 25;
        const rotateY = (centerX - x) / 25;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
      });

      Utils.on(card, 'mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      });
    });
  }
};
