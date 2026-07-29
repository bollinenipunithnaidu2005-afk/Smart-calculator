/**
 * Smart Calculator Pro - Comprehensive Multi-Unit, Currency, Base & Financial Engine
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

    if (category === 'temperature') {
      return this.convertTemperature(value, fromUnit, toUnit);
    }

    const units = catObj.units;
    const fromFactor = units[fromUnit]?.factor;
    const toFactor = units[toUnit]?.factor;

    if (!fromFactor || !toFactor) return value;

    const baseValue = value * fromFactor;
    return baseValue / toFactor;
  }

  /**
   * Temperature conversion logic
   */
  convertTemperature(value, from, to) {
    if (from === to) return value;
    let celsius = value;
    if (from === 'F') celsius = (value - 32) * (5 / 9);
    if (from === 'K') celsius = value - 273.15;

    if (to === 'C') return celsius;
    if (to === 'F') return (celsius * (9 / 5)) + 32;
    if (to === 'K') return celsius + 273.15;
    return value;
  }

  /**
   * Base / N-ary Number System Converter (Decimal, Binary, Hex, Octal)
   * @param {string} value 
   * @param {string} fromBase 'DEC' | 'BIN' | 'HEX' | 'OCT'
   * @param {string} toBase 'DEC' | 'BIN' | 'HEX' | 'OCT'
   * @returns {string}
   */
  convertBase(value, fromBase, toBase) {
    if (!value || value === '') return '0';

    let decimalVal = 0;

    try {
      if (fromBase === 'DEC') decimalVal = parseInt(value, 10);
      else if (fromBase === 'BIN') decimalVal = parseInt(value, 2);
      else if (fromBase === 'HEX') decimalVal = parseInt(value, 16);
      else if (fromBase === 'OCT') decimalVal = parseInt(value, 8);

      if (isNaN(decimalVal)) return 'Invalid Input';

      if (toBase === 'DEC') return decimalVal.toString(10);
      if (toBase === 'BIN') return decimalVal.toString(2);
      if (toBase === 'HEX') return decimalVal.toString(16).toUpperCase();
      if (toBase === 'OCT') return decimalVal.toString(8);

    } catch (e) {
      return 'Error';
    }

    return '0';
  }

  /**
   * Financial Loan & Mortgage Calculation Engine
   * @param {number} principal Principal loan amount
   * @param {number} annualRate Annual interest rate (%)
   * @param {number} termYears Term length in years
   * @returns {Object} { monthlyPayment, totalPayment, totalInterest }
   */
  calculateLoan(principal, annualRate, termYears) {
    if (!principal || !annualRate || !termYears || principal <= 0 || termYears <= 0) {
      return { monthlyPayment: 0, totalPayment: 0, totalInterest: 0 };
    }

    const monthlyRate = (annualRate / 100) / 12;
    const totalPayments = termYears * 12;

    let monthlyPayment = 0;
    if (monthlyRate === 0) {
      monthlyPayment = principal / totalPayments;
    } else {
      monthlyPayment = (principal * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) /
                       (Math.pow(1 + monthlyRate, totalPayments) - 1);
    }

    const totalPayment = monthlyPayment * totalPayments;
    const totalInterest = totalPayment - principal;

    return {
      monthlyPayment: Number(monthlyPayment.toFixed(2)),
      totalPayment: Number(totalPayment.toFixed(2)),
      totalInterest: Number(totalInterest.toFixed(2))
    };
  }

  /**
   * Health & BMI Calculator Engine
   * @param {number} weightKg Weight in Kilograms
   * @param {number} heightCm Height in Centimeters
   * @returns {Object} { bmi, category }
   */
  calculateBMI(weightKg, heightCm) {
    if (!weightKg || !heightCm || heightCm <= 0) return { bmi: 0, category: 'Invalid' };
    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);

    let category = 'Normal Weight';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi >= 25 && bmi < 29.9) category = 'Overweight';
    else if (bmi >= 30) category = 'Obese';

    return {
      bmi: Number(bmi.toFixed(1)),
      category: category
    };
  }

  /**
   * Get list of categories
   */
  getCategories() {
    return Object.keys(this.categories).map((key) => ({
      id: key,
      name: this.categories[key].name
    }));
  }

  /**
   * Get units map for category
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
