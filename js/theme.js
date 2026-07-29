/**
 * Smart Calculator Pro - Theme Manager
 * Manages theme state, DOM attribute bindings, and user preference persistence.
 */

export class ThemeManager {
  /**
   * @param {StorageManager} storage 
   */
  constructor(storage) {
    this.storage = storage;
    this.STORAGE_KEY = 'user_theme_preference';
    this.validThemes = ['dark', 'light', 'neon', 'midnight'];
    this.currentTheme = 'dark';
  }

  /**
   * Initialize theme system
   */
  init() {
    const savedTheme = this.storage.get(this.STORAGE_KEY);
    const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme && this.validThemes.includes(savedTheme)) {
      this.currentTheme = savedTheme;
    } else {
      this.currentTheme = systemPrefersDark ? 'dark' : 'light';
    }

    this.applyTheme(this.currentTheme);
    this.listenToSystemChanges();
  }

  /**
   * Apply selected theme to DOM root
   * @param {string} themeName 
   */
  applyTheme(themeName) {
    if (!this.validThemes.includes(themeName)) return;

    this.currentTheme = themeName;
    document.documentElement.setAttribute('data-theme', themeName);
    this.storage.set(this.STORAGE_KEY, themeName);
    
    // Dispatch custom event for subscribers
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: themeName } }));
  }

  /**
   * Get active theme name
   * @returns {string}
   */
  getTheme() {
    return this.currentTheme;
  }

  /**
   * Listen for OS system theme changes
   * @private
   */
  listenToSystemChanges() {
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!this.storage.get(this.STORAGE_KEY)) {
          this.applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  }
}
