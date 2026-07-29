/**
 * Smart Calculator 3D Pro - Three.js WebGL Background Engine
 * Renders interactive 3D floating geometric shapes, glowing particle meshes, and mouse parallax camera physics.
 */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

export class ThreeSceneManager {
  constructor() {
    this.container = null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.meshGroup = null;
    this.particles = null;

    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;

    this.shapes = [];
    this.isLowPowerMode = false;
  }

  /**
   * Initialize Three.js WebGL Scene
   * @param {string} [containerId='threeCanvasContainer'] 
   */
  init(containerId = 'threeCanvasContainer') {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = containerId;
      this.container.style.position = 'fixed';
      this.container.style.top = '0';
      this.container.style.left = '0';
      this.container.style.width = '100vw';
      this.container.style.height = '100vh';
      this.container.style.zIndex = '0';
      this.container.style.pointerEvents = 'none';
      document.body.appendChild(this.container);
    }

    // 1. Scene Setup
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0f172a, 0.015);

    // 2. Camera Setup
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 30;

    // 3. Renderer Setup
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // 4. Create 3D Objects & Particle Field
    this.createLights();
    this.createFloatingShapes();
    this.createParticleField();

    // 5. Event Listeners
    window.addEventListener('resize', () => this.onWindowResize());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));

    // 6. Start Render Loop
    this.animate();
    console.log('[ThreeSceneManager] Hardware-accelerated 3D WebGL Scene Initialized.');
  }

  /**
   * Ambient and Directional Lighting
   */
  createLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x6366f1, 2, 80);
    pointLight1.position.set(20, 20, 20);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xec4899, 1.5, 80);
    pointLight2.position.set(-20, -20, 10);
    this.scene.add(pointLight2);
  }

  /**
   * Create Floating 3D Geometric Objects
   */
  createFloatingShapes() {
    this.meshGroup = new THREE.Group();

    const geometries = [
      new THREE.IcosahedronGeometry(2.5, 1),
      new THREE.TorusGeometry(2, 0.6, 16, 100),
      new THREE.OctahedronGeometry(2, 0),
      new THREE.DodecahedronGeometry(2.2, 0),
      new THREE.TorusKnotGeometry(1.5, 0.4, 100, 16)
    ];

    const materials = [
      new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        wireframe: true,
        transparent: true,
        opacity: 0.35
      }),
      new THREE.MeshStandardMaterial({
        color: 0xec4899,
        wireframe: true,
        transparent: true,
        opacity: 0.30
      }),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        wireframe: true,
        transparent: true,
        opacity: 0.25
      })
    ];

    // Create 12 floating objects dispersed in 3D space
    for (let i = 0; i < 12; i++) {
      const geom = geometries[i % geometries.length];
      const mat = materials[i % materials.length];
      const mesh = new THREE.Mesh(geom, mat);

      mesh.position.set(
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 35,
        (Math.random() - 0.5) * 30 - 10
      );

      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      const scale = 0.6 + Math.random() * 0.8;
      mesh.scale.set(scale, scale, scale);

      // Random rotational velocities
      mesh.userData = {
        rotSpeedX: (Math.random() - 0.5) * 0.008,
        rotSpeedY: (Math.random() - 0.5) * 0.008,
        rotSpeedZ: (Math.random() - 0.5) * 0.008,
        floatSpeed: 0.005 + Math.random() * 0.01,
        initialY: mesh.position.y
      };

      this.shapes.push(mesh);
      this.meshGroup.add(mesh);
    }

    this.scene.add(this.meshGroup);
  }

  /**
   * Create Glowing Ambient Particle Mesh
   */
  createParticleField() {
    const particleCount = 400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0x818cf8);
    const color2 = new THREE.Color(0xec4899);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;

      const mixedColor = color1.clone().lerp(color2, Math.random());
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.35,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  /**
   * Mouse Movement Parallax Tracking
   * @param {MouseEvent} event 
   */
  onMouseMove(event) {
    this.targetMouseX = (event.clientX - window.innerWidth / 2) * 0.0008;
    this.targetMouseY = (event.clientY - window.innerHeight / 2) * 0.0008;
  }

  /**
   * Window Resize Listener
   */
  onWindowResize() {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /**
   * Trigger 3D Particle Pulse Effect on keypress / calculation
   */
  triggerPulse() {
    if (!this.meshGroup) return;
    this.meshGroup.children.forEach((child) => {
      child.scale.multiplyScalar(1.15);
      setTimeout(() => {
        child.scale.divideScalar(1.15);
      }, 180);
    });
  }

  /**
   * Render Animation Loop
   */
  animate() {
    requestAnimationFrame(() => this.animate());

    // Interpolate mouse movement for smooth camera damping
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    if (this.camera) {
      this.camera.position.x = this.mouseX * 15;
      this.camera.position.y = -this.mouseY * 15;
      this.camera.lookAt(this.scene.position);
    }

    // Rotate floating shapes
    if (this.shapes) {
      this.shapes.forEach((shape) => {
        shape.rotation.x += shape.userData.rotSpeedX;
        shape.rotation.y += shape.userData.rotSpeedY;
        shape.rotation.z += shape.userData.rotSpeedZ;
        shape.position.y = shape.userData.initialY + Math.sin(Date.now() * shape.userData.floatSpeed) * 1.5;
      });
    }

    // Slowly rotate particle field
    if (this.particles) {
      this.particles.rotation.y += 0.0005;
      this.particles.rotation.x += 0.0002;
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
