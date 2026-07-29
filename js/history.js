/**
 * Smart Calculator Pro - History Manager & UI Renderer
 * Persists calculations, renders interactive history logs, and handles re-loading expressions.
 */

import { Utils } from './utils.js';

export class HistoryManager {
  /**
   * @param {StorageManager} storage 
   */
  constructor(storage) {
    this.storage = storage;
    this.STORAGE_KEY = 'calculation_history_v1';
    this.historyStack = [];
    this.maxEntries = 50;
  }

  /**
   * Initialize history stack from storage
   */
  init() {
    this.historyStack = this.storage.get(this.STORAGE_KEY, []);
  }

  /**
   * Add calculation entry to stack and save
   * @param {string} expression 
   * @param {string} result 
   */
  addEntry(expression, result) {
    if (!expression || result === 'Error') return;

    // Avoid duplicate contiguous entries
    if (this.historyStack.length > 0 && this.historyStack[0].expression === expression) {
      return;
    }

    const entry = {
      id: 'hist_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      expression: expression,
      result: result
    };

    this.historyStack.unshift(entry);

    if (this.historyStack.length > this.maxEntries) {
      this.historyStack.pop();
    }

    this.storage.set(this.STORAGE_KEY, this.historyStack);
    this.render();
  }

  /**
   * Clear all history entries
   */
  clearHistory() {
    this.historyStack = [];
    this.storage.set(this.STORAGE_KEY, []);
    this.render();
    Utils.showToast('Calculation history cleared', 'info');
  }

  /**
   * Delete single entry by ID
   * @param {string} id 
   */
  deleteEntry(id) {
    this.historyStack = this.historyStack.filter((item) => item.id !== id);
    this.storage.set(this.STORAGE_KEY, this.historyStack);
    this.render();
  }

  /**
   * Render history items into targeted DOM container elements
   * @param {string} [containerId='historyListContainer'] 
   */
  render(containerId = 'historyListContainer') {
    const container = Utils.qs(`#${containerId}`);
    const dashboardPreview = Utils.qs('#dashboardHistoryPreview');

    const renderHTML = (items, isCompact = false) => {
      if (!items || items.length === 0) {
        return `
          <div class="empty-history-state">
            <i class="fa-solid fa-clock-rotate-left fa-2x"></i>
            <p>No calculation history yet.</p>
          </div>`;
      }

      return items.map((item) => `
        <div class="history-item glass-panel" data-id="${item.id}" data-result="${item.result}" data-expr="${item.expression}">
          <div class="history-item-header">
            <span class="history-expr">${item.expression}</span>
            <span class="history-time">${item.timestamp}</span>
          </div>
          <div class="history-item-body">
            <span class="history-equals">=</span>
            <span class="history-result">${item.result}</span>
            ${!isCompact ? `
              <div class="history-actions">
                <button class="history-action-btn use-result-btn" title="Use Result in Calculator">
                  <i class="fa-solid fa-arrow-turn-up"></i>
                </button>
                <button class="history-action-btn copy-result-btn" title="Copy Result">
                  <i class="fa-regular fa-copy"></i>
                </button>
                <button class="history-action-btn delete-item-btn" title="Delete">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      `).join('');
    };

    if (container) {
      container.innerHTML = renderHTML(this.historyStack, false);
      this.bindHistoryEvents(container);
    }

    if (dashboardPreview) {
      dashboardPreview.innerHTML = renderHTML(this.historyStack.slice(0, 3), true);
      this.bindHistoryEvents(dashboardPreview);
    }
  }

  /**
   * Bind event listeners on history items (Load into calc, copy, delete)
   * @param {Element} container 
   */
  bindHistoryEvents(container) {
    const items = Utils.qsa('.history-item', container);

    items.forEach((item) => {
      const expr = item.getAttribute('data-expr');
      const res = item.getAttribute('data-result');
      const id = item.getAttribute('data-id');

      // Use result button
      const useBtn = Utils.qs('.use-result-btn', item);
      if (useBtn) {
        Utils.on(useBtn, 'click', (e) => {
          e.stopPropagation();
          window.dispatchEvent(new CustomEvent('loadHistoryResult', { detail: { value: res } }));
          Utils.showToast(`Loaded ${res} into calculator`, 'success');
        });
      }

      // Copy result button
      const copyBtn = Utils.qs('.copy-result-btn', item);
      if (copyBtn) {
        Utils.on(copyBtn, 'click', (e) => {
          e.stopPropagation();
          Utils.copyToClipboard(res).then(() => {
            Utils.showToast(`Copied ${res} to clipboard`, 'success');
          });
        });
      }

      // Delete item button
      const delBtn = Utils.qs('.delete-item-btn', item);
      if (delBtn) {
        Utils.on(delBtn, 'click', (e) => {
          e.stopPropagation();
          this.deleteEntry(id);
        });
      }

      // Item click loads expression
      Utils.on(item, 'click', () => {
        window.dispatchEvent(new CustomEvent('loadHistoryExpression', { detail: { expression: expr, result: res } }));
        Utils.showToast(`Loaded "${expr}"`, 'info');
      });
    });
  }
}
