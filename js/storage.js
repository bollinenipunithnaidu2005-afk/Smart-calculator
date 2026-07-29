/**
 * Smart Calculator Pro - Local Storage Manager
 * Production-ready wrapper for localStorage with error handling & memory fallback.
 */

export class StorageManager {
  /**
   * @param {string} prefix Key namespace prefix
   */
  constructor(prefix = 'smart_calc_') {
    this.prefix = prefix;
    this.memoryStorage = new Map();
    this.isAvailable = this.checkStorageAvailability();
  }

  /**
   * Test availability of window.localStorage
   * @private
   * @returns {boolean}
   */
  checkStorageAvailability() {
    try {
      const testKey = `${this.prefix}test`;
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn('[StorageManager] localStorage not accessible. Using in-memory storage fallback.', e);
      return false;
    }
  }

  /**
   * Get item by key
   * @param {string} key 
   * @param {*} [defaultValue=null] 
   * @returns {*}
   */
  get(key, defaultValue = null) {
    const fullKey = `${this.prefix}${key}`;
    try {
      if (this.isAvailable) {
        const item = window.localStorage.getItem(fullKey);
        return item !== null ? JSON.parse(item) : defaultValue;
      } else {
        return this.memoryStorage.has(fullKey) ? this.memoryStorage.get(fullKey) : defaultValue;
      }
    } catch (e) {
      console.error(`[StorageManager] Failed to read key: ${key}`, e);
      return defaultValue;
    }
  }

  /**
   * Set item key-value pair
   * @param {string} key 
   * @param {*} value 
   * @returns {boolean}
   */
  set(key, value) {
    const fullKey = `${this.prefix}${key}`;
    try {
      const serialized = JSON.stringify(value);
      if (this.isAvailable) {
        window.localStorage.setItem(fullKey, serialized);
      } else {
        this.memoryStorage.set(fullKey, value);
      }
      return true;
    } catch (e) {
      console.error(`[StorageManager] Failed to write key: ${key}`, e);
      return false;
    }
  }

  /**
   * Remove item by key
   * @param {string} key 
   */
  remove(key) {
    const fullKey = `${this.prefix}${key}`;
    if (this.isAvailable) {
      window.localStorage.removeItem(fullKey);
    } else {
      this.memoryStorage.delete(fullKey);
    }
  }

  /**
   * Clear all items within prefix namespace
   */
  clearNamespace() {
    if (this.isAvailable) {
      Object.keys(window.localStorage).forEach(key => {
        if (key.startsWith(this.prefix)) {
          window.localStorage.removeItem(key);
        }
      });
    } else {
      this.memoryStorage.clear();
    }
  }
}
