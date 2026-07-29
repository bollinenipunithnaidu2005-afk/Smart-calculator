/**
 * Smart Calculator Pro - Comprehensive Multi-Unit & Currency Converter Engine
 * Converts between metric, imperial, temperature, area, volume, and currency units.
 */

export class ConverterEngine {
  constructor() {
    this.categories = {
      length: {
        name: 'Length',
        baseUnit: 'm',
        units: {
          m: { name: 'Meters (m)', factor: 1 },
          km: { name: 'Kilometers (km)', factor: 1000 },
          cm: { name: 'Centimeters (cm)', factor: 0.01 },
          mm: { name: 'Millimeters (mm)', factor: 0.001 },
          mi: { name: 'Miles (mi)', factor: 1609.344 },
          ft: { name: 'Feet (ft)', factor: 0.3048 },
          in: { name: 'Inches (in)', factor: 0.0254 },
          yd: { name: 'Yards (yd)', factor: 0.9144 }
        }
      },
      mass: {
        name: 'Mass & Weight',
        baseUnit: 'kg',
        units: {
          kg: { name: 'Kilograms (kg)', factor: 1 },
          g: { name: 'Grams (g)', factor: 0.001 },
          mg: { name: 'Milligrams (mg)', factor: 0.000001 },
          lb: { name: 'Pounds (lbs)', factor: 0.45359237 },
          oz: { name: 'Ounces (oz)', factor: 0.028349523125 },
          ton: { name: 'Metric Tons (t)', factor: 1000 }
        }
      },
      temperature: {
        name: 'Temperature',
        type: 'custom',
        units: {
          C: { name: 'Celsius (°C)' },
          F: { name: 'Fahrenheit (°F)' },
          K: { name: 'Kelvin (K)' }
        }
      },
      currency: {
        name: 'Currency',
        baseUnit: 'USD',
        units: {
          USD: { name: 'US Dollar ($)', factor: 1 },
          EUR: { name: 'Euro (€)', factor: 1.09 },
          GBP: { name: 'British Pound (£)', factor: 1.28 },
          JPY: { name: 'Japanese Yen (¥)', factor: 0.0065 },
          INR: { name: 'Indian Rupee (₹)', factor: 0.012 },
          CAD: { name: 'Canadian Dollar (C$)', factor: 0.73 },
          AUD: { name: 'Australian Dollar (A$)', factor: 0.66 },
          CHF: { name: 'Swiss Franc (CHF)', factor: 1.12 }
        }
      },
      area: {
        name: 'Area',
        baseUnit: 'sq_m',
        units: {
          sq_m: { name: 'Square Meters (m²)', factor: 1 },
          sq_km: { name: 'Square Kilometers (km²)', factor: 1000000 },
          sq_ft: { name: 'Square Feet (ft²)', factor: 0.092903 },
          acre: { name: 'Acres (ac)', factor: 4046.85642 },
          hectare: { name: 'Hectares (ha)', factor: 10000 }
        }
      },
      volume: {
        name: 'Volume',
        baseUnit: 'liter',
        units: {
          liter: { name: 'Liters (L)', factor: 1 },
          ml: { name: 'Milliliters (mL)', factor: 0.001 },
          cu_m: { name: 'Cubic Meters (m³)', factor: 1000 },
          gal: { name: 'US Gallons (gal)', factor: 3.78541 },
          cup: { name: 'US Cups', factor: 0.24 }
        }
      }
    };
  }

  /**
   * Convert value from source unit to target unit in category
   * @param {number} value 
   * @param {string} fromUnit 
   * @param {string} toUnit 
   * @param {string} category 
   * @returns {number}
   */
  convert(value, fromUnit, toUnit, category) {
    if (isNaN(value) || value === null) return 0;
    const catObj = this.categories[category];
    if (!catObj) return value;

    // Handle custom temperature logic
    if (category === 'temperature') {
      return this.convertTemperature(value, fromUnit, toUnit);
    }

    const units = catObj.units;
    const fromFactor = units[fromUnit]?.factor;
    const toFactor = units[toUnit]?.factor;

    if (!fromFactor || !toFactor) return value;

    // Convert value to base unit, then convert from base unit to target
    const baseValue = value * fromFactor;
    return baseValue / toFactor;
  }

  /**
   * Temperature conversion logic
   * @private
   */
  convertTemperature(value, from, to) {
    if (from === to) return value;

    // Convert to Celsius first
    let celsius = value;
    if (from === 'F') celsius = (value - 32) * (5 / 9);
    if (from === 'K') celsius = value - 273.15;

    // Convert Celsius to target
    if (to === 'C') return celsius;
    if (to === 'F') return (celsius * (9 / 5)) + 32;
    if (to === 'K') return celsius + 273.15;

    return value;
  }

  /**
   * Get list of categories
   * @returns {Array<Object>}
   */
  getCategories() {
    return Object.keys(this.categories).map((key) => ({
      id: key,
      name: this.categories[key].name
    }));
  }

  /**
   * Get units map for a category
   * @param {string} category 
   * @returns {Array<Object>}
   */
  getCategoryUnits(category) {
    const catObj = this.categories[category];
    if (!catObj) return [];

    return Object.keys(catObj.units).map((unitKey) => ({
      id: unitKey,
      name: catObj.units[unitKey].name
    }));
  }
}
