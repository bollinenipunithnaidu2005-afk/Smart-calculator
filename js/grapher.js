/**
 * Smart Calculator 3D Pro - Function Graph Plotter Engine
 * Renders mathematical functions (2D/3D curves) onto HTML5 Canvas with dynamic grid & controls.
 */

export class GraphPlotter {
  /**
   * @param {string} canvasId 
   */
  constructor(canvasId = 'graphCanvas') {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

    this.scale = 40; // Pixels per unit
    this.offsetX = 0;
    this.offsetY = 0;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;

    this.currentFunction = 'Math.sin(x)';
    this.functionExpr = 'sin(x)';
  }

  /**
   * Initialize Graph Plotter & Bind Mouse Drag / Zoom events
   */
  init() {
    if (!this.canvas) return;

    this.resizeCanvas();
    this.offsetX = this.canvas.width / 2;
    this.offsetY = this.canvas.height / 2;

    this.bindEvents();
    this.draw();

    console.log('[GraphPlotter] Function Grapher Initialized.');
  }

  /**
   * Resize Canvas to fit container
   */
  resizeCanvas() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    if (parent) {
      this.canvas.width = parent.clientWidth || 600;
      this.canvas.height = 420;
      this.offsetX = this.canvas.width / 2;
      this.offsetY = this.canvas.height / 2;
    }
  }

  /**
   * Bind Mouse Pan & Zoom Wheel Events
   */
  bindEvents() {
    if (!this.canvas) return;

    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.draw();
    });

    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.dragStartX = e.clientX - this.offsetX;
      this.dragStartY = e.clientY - this.offsetY;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        this.offsetX = e.clientX - this.dragStartX;
        this.offsetY = e.clientY - this.dragStartY;
        this.draw();
      }
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
      this.scale *= zoomFactor;
      this.scale = Math.max(10, Math.min(200, this.scale));
      this.draw();
    });
  }

  /**
   * Set & Parse mathematical function string
   * @param {string} expr e.g. "sin(x)", "x^2", "cos(x) * x"
   */
  setFunction(expr) {
    this.functionExpr = expr;
    let sanitized = expr
      .replace(/sin/g, 'Math.sin')
      .replace(/cos/g, 'Math.cos')
      .replace(/tan/g, 'Math.tan')
      .replace(/sqrt/g, 'Math.sqrt')
      .replace(/abs/g, 'Math.abs')
      .replace(/log/g, 'Math.log10')
      .replace(/ln/g, 'Math.log')
      .replace(/π/g, 'Math.PI')
      .replace(/e/g, 'Math.E')
      .replace(/\^/g, '**');

    this.currentFunction = sanitized;
    this.draw();
  }

  /**
   * Main Drawing Pipeline: Grid + Axes + Function Curve
   */
  draw() {
    if (!this.ctx || !this.canvas) return;
    const width = this.canvas.width;
    const height = this.canvas.height;

    // Clear Canvas
    this.ctx.clearRect(0, 0, width, height);

    // Draw Background
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    this.ctx.fillRect(0, 0, width, height);

    // Draw Coordinate Grid Lines
    this.drawGrid(width, height);

    // Draw Axis Lines
    this.drawAxes(width, height);

    // Draw Mathematical Curve
    this.drawCurve(width, height);
  }

  /**
   * Draw Grid Lines
   * @private
   */
  drawGrid(width, height) {
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    this.ctx.lineWidth = 1;
    this.ctx.font = '10px Outfit, sans-serif';
    this.ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';

    // Vertical Lines
    const startX = Math.floor(-this.offsetX / this.scale);
    const endX = Math.ceil((width - this.offsetX) / this.scale);

    for (let x = startX; x <= endX; x++) {
      const canvasX = this.offsetX + x * this.scale;
      this.ctx.beginPath();
      this.ctx.moveTo(canvasX, 0);
      this.ctx.lineTo(canvasX, height);
      this.ctx.stroke();

      if (x !== 0) {
        this.ctx.fillText(x.toString(), canvasX + 4, this.offsetY + 12);
      }
    }

    // Horizontal Lines
    const startY = Math.floor(-this.offsetY / this.scale);
    const endY = Math.ceil((height - this.offsetY) / this.scale);

    for (let y = startY; y <= endY; y++) {
      const canvasY = this.offsetY + y * this.scale;
      this.ctx.beginPath();
      this.ctx.moveTo(0, canvasY);
      this.ctx.lineTo(width, canvasY);
      this.ctx.stroke();

      if (y !== 0) {
        this.ctx.fillText((-y).toString(), this.offsetX + 4, canvasY - 4);
      }
    }
  }

  /**
   * Draw Main X and Y Axes
   * @private
   */
  drawAxes(width, height) {
    this.ctx.strokeStyle = 'rgba(129, 140, 248, 0.6)';
    this.ctx.lineWidth = 2;

    // X-Axis
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.offsetY);
    this.ctx.lineTo(width, this.offsetY);
    this.ctx.stroke();

    // Y-Axis
    this.ctx.beginPath();
    this.ctx.moveTo(this.offsetX, 0);
    this.ctx.lineTo(this.offsetX, height);
    this.ctx.stroke();
  }

  /**
   * Draw Math Function Curve
   * @private
   */
  drawCurve(width, height) {
    this.ctx.strokeStyle = '#00f0ff'; // Neon Cyan
    this.ctx.lineWidth = 3;
    this.ctx.shadowColor = '#00f0ff';
    this.ctx.shadowBlur = 10;

    this.ctx.beginPath();
    let isFirst = true;

    try {
      const evalFunc = new Function('x', `return (${this.currentFunction});`);

      for (let px = 0; px < width; px += 2) {
        const x = (px - this.offsetX) / this.scale;
        let y;

        try {
          y = evalFunc(x);
        } catch (e) {
          isFirst = true;
          continue;
        }

        if (isNaN(y) || !isFinite(y)) {
          isFirst = true;
          continue;
        }

        const py = this.offsetY - y * this.scale;

        if (py < -500 || py > height + 500) {
          isFirst = true;
          continue;
        }

        if (isFirst) {
          this.ctx.moveTo(px, py);
          isFirst = false;
        } else {
          this.ctx.lineTo(px, py);
        }
      }

      this.ctx.stroke();
    } catch (err) {
      console.warn('[GraphPlotter] Function evaluation error:', err.message);
    }

    this.ctx.shadowBlur = 0; // Reset glow
  }

  /**
   * Reset Zoom and Pan to origin
   */
  resetView() {
    if (!this.canvas) return;
    this.scale = 40;
    this.offsetX = this.canvas.width / 2;
    this.offsetY = this.canvas.height / 2;
    this.draw();
  }
}
