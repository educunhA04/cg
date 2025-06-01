import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MyWindow } from './MyWindow.js';
import { MyCube }   from './MyCube.js';
import { MyCircle } from './MyCircle.js';

/**
 * MyBuilding - Represents a fire station building with animated helipad
 * Features:
 * - Three-module structure (central + two sides)
 * - Animated helipad with texture switching based on helicopter state
 * - Corner lights with pulsing effects during helicopter operations
 * - Windows, doors, and signage
 * - Shader-based wall texturing with fallback to basic materials
 */
export class MyBuilding extends CGFobject {
  /**
   * @param {CGFscene} scene
   * @param {number} totalWidth - Total width across all three modules
   * @param {number} sideFloors - Number of floors in side modules
   * @param {number} windowsPerFloor - Number of windows per floor
   * @param {CGFtexture} windowTexture - Texture for windows
   * @param {CGFtexture} doorTexture - Texture for entrance door
   * @param {CGFtexture} signTexture - Texture for building sign
   * @param {CGFtexture} helipadTexture - Default helipad texture
   * @param {CGFtexture} helipadUpTexture - Helipad texture for takeoff state
   * @param {CGFtexture} helipadDownTexture - Helipad texture for landing state
   * @param {CGFtexture} wallMapTexture - Brick texture for walls
   * @param {number[]} color - RGBA color values for building walls
   */
  constructor(
    scene,
    totalWidth,
    sideFloors,
    windowsPerFloor,
    windowTexture,
    doorTexture,
    signTexture,
    helipadTexture,
    helipadUpTexture,
    helipadDownTexture,
    wallMapTexture,
    color = [0.9, 0.9, 0.9, 1]
  ) {
    super(scene);
    this.scene = scene;

    // Store building parameters
    this.totalWidth      = totalWidth;
    this.sideFloors      = sideFloors;
    this.centralFloors   = sideFloors + 1; // Central module is always one floor taller
    this.windowsPerFloor = windowsPerFloor;
    this.windowTexture  = windowTexture;
    this.doorTexture    = doorTexture;
    this.signTexture    = signTexture;
    this.helipadTexture = helipadTexture;
    this.helipadUpTexture = helipadUpTexture;
    this.helipadDownTexture = helipadDownTexture;
    this.wallMapTexture = wallMapTexture;
    this.color          = color;

    // Animation state for helipad and lights
    this.time = 0;
    this.helicopterState = 'idle'; // Current helicopter state: 'idle', 'takingOff', 'landing'
    this.textureBlinkSpeed = 0.003; // Frequency of texture blinking during operations
    this.lightPulseSpeed = 0.004;   // Frequency of light pulsing during operations

    // Calculate module dimensions based on proportional sizing
    const sideToCentralRatio = 0.6;
    this.centralWidth = totalWidth / (1 + 2 * sideToCentralRatio);
    this.sideWidth = this.centralWidth * sideToCentralRatio;

    this.centralDepth = 7;
    this.sideDepth = this.centralDepth * 0.75;
    this.floorH = 2.0; // Height of each floor

    // Initialize geometric objects
    this.windowQuad = new MyWindow(scene, 1, 1.2, this.windowTexture);
    this.cube       = new MyCube(scene);
    this.circle     = new MyCircle(scene, 64);
    this.cornerLight = new MyCube(scene); // Small cubes for corner lights

    this.initializeMaterials();
  }

  /**
   * Initialize materials and attempt to load shaders
   * Falls back to basic materials if shader loading fails
   */
  initializeMaterials() {
    // Attempt to create wall shader with fallback
    this.wallShader = null;
    this.useShader = false;

    try {
      const CGFModule = window.CGF || {};
      const CGFshader = CGFModule.CGFshader;
      
      if (CGFshader && typeof CGFshader === 'function') {
        this.wallShader = new CGFshader(this.scene.gl, "shaders/wall.vert", "shaders/wall.frag");
        this.useShader = true;
      } else {
        throw new Error('CGFshader not available');
      }
    } catch (error) {
      // Shader loading failed, use basic materials
      this.useShader = false;
    }

    // Initialize wall material
    this.wallMat = new CGFappearance(this.scene);
    
    if (this.useShader && this.wallShader) {
      try {
        this.wallMat.setShader(this.wallShader);
        this.wallMat.setTexture(this.wallMapTexture);
        this.wallMat.setTextureWrap('REPEAT', 'REPEAT');
      } catch (error) {
        // Shader setup failed, fall back to basic material
        this.useShader = false;
        this.setupBasicMaterial();
      }
    } else {
      this.setupBasicMaterial();
    }

    // Initialize helipad materials for different operational states
    this.helipadMat = new CGFappearance(this.scene);
    this.helipadMat.setAmbient(1, 1, 1, 1);
    this.helipadMat.setDiffuse(1, 1, 1, 1);
    this.helipadMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.helipadMat.setShininess(10);
    this.helipadMat.setTexture(this.helipadTexture);
    this.helipadMat.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');

    this.helipadUpMat = new CGFappearance(this.scene);
    this.helipadUpMat.setAmbient(1, 1, 1, 1);
    this.helipadUpMat.setDiffuse(1, 1, 1, 1);
    this.helipadUpMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.helipadUpMat.setShininess(10);
    this.helipadUpMat.setTexture(this.helipadUpTexture);
    this.helipadUpMat.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');

    this.helipadDownMat = new CGFappearance(this.scene);
    this.helipadDownMat.setAmbient(1, 1, 1, 1);
    this.helipadDownMat.setDiffuse(1, 1, 1, 1);
    this.helipadDownMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.helipadDownMat.setShininess(10);
    this.helipadDownMat.setTexture(this.helipadDownTexture);
    this.helipadDownMat.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');

    // Initialize corner light materials (off and on states)
    this.lightOffMat = new CGFappearance(this.scene);
    this.lightOffMat.setAmbient(0.2, 0.2, 0.2, 1);
    this.lightOffMat.setDiffuse(0.3, 0.3, 0.3, 1);
    this.lightOffMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.lightOffMat.setShininess(10);
    this.lightOffMat.setEmission(0, 0, 0, 1); // No emission when off

    this.lightOnMat = new CGFappearance(this.scene);
    this.lightOnMat.setAmbient(1, 0.2, 0.2, 1);
    this.lightOnMat.setDiffuse(1, 0.4, 0.4, 1);
    this.lightOnMat.setSpecular(1, 0.6, 0.6, 1);
    this.lightOnMat.setShininess(50);
    // Emission will be set dynamically based on pulse
  }

  /**
   * Setup fallback basic material when shaders are not available
   */
  setupBasicMaterial() {
    this.wallMat.setAmbient(...this.color);
    this.wallMat.setDiffuse(...this.color);
    this.wallMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.wallMat.setShininess(10);
    if (this.wallMapTexture) {
      this.wallMat.setTexture(this.wallMapTexture);
      this.wallMat.setTextureWrap('REPEAT', 'REPEAT');
    }
  }

  /**
   * Update animation state based on helicopter operations
   * @param {number} deltaTime - Time elapsed since last update
   * @param {string} helicopterState - Current helicopter state ('idle', 'takingOff', 'landing')
   */
  update(deltaTime, helicopterState = 'idle') {
    this.time += deltaTime;
    this.helicopterState = helicopterState;
  }

  /**
   * Get the world position of the helipad for helicopter navigation
   * @returns {object} Position object with x, y, z coordinates
   */
  getHelipadPosition() {
    return {
      x: 0, // Central module is always at x=0
      y: this.centralFloors * this.floorH + 0.05, // Roof position with small offset
      z: 0  // Centered in depth
    };
  }

  /**
   * Get the appropriate helipad material based on current helicopter state
   * Implements blinking animation during takeoff/landing operations
   * @returns {CGFappearance} The material to use for helipad rendering
   */
  getCurrentHelipadMaterial() {
    if (this.helicopterState === 'idle') {
      return this.helipadMat;
    }
    
    // Calculate blinking effect using sinusoidal function
    const blinkPhase = Math.sin(this.time * this.textureBlinkSpeed);
    const useAlternateTexture = blinkPhase > 0;
    
    if (this.helicopterState === 'takingOff') {
      return useAlternateTexture ? this.helipadUpMat : this.helipadMat;
    } else if (this.helicopterState === 'landing') {
      return useAlternateTexture ? this.helipadDownMat : this.helipadMat;
    }
    
    return this.helipadMat;
  }

  /**
   * Get corner light material with dynamic pulsating emission effect
   * @returns {CGFappearance} The material to use for corner lights
   */
  getCornerLightMaterial() {
    if (this.helicopterState === 'idle') {
      return this.lightOffMat;
    }
    
    // Calculate sinusoidal pulse for emission intensity
    const pulseIntensity = (Math.sin(this.time * this.lightPulseSpeed) + 1) * 0.5; // 0 to 1
    const emissionIntensity = 0.3 + pulseIntensity * 0.7; // 0.3 to 1.0
    
    // Update emission properties dynamically
    this.lightOnMat.setEmission(
      emissionIntensity, 
      emissionIntensity * 0.2, 
      emissionIntensity * 0.2, 
      1
    );
    
    return this.lightOnMat;
  }

  /**
   * Display corner lights around the helipad perimeter
   * @param {number} xOff - X offset for positioning
   * @param {number} roofY - Y coordinate of the roof
   */
  displayCornerLights(xOff, roofY) {
    const s = this.scene;
    const helipadRadius = this.centralDepth * 0.6 * 0.5; // Half the helipad diameter
    const lightSize = 0.15;
    const lightHeight = 0.1;
    
    // Define positions for four corner lights
    const cornerPositions = [
      { x: helipadRadius * 0.7, z: helipadRadius * 0.7 },   // Front-right
      { x: -helipadRadius * 0.7, z: helipadRadius * 0.7 },  // Front-left
      { x: helipadRadius * 0.7, z: -helipadRadius * 0.7 },  // Back-right
      { x: -helipadRadius * 0.7, z: -helipadRadius * 0.7 }  // Back-left
    ];
    
    const lightMaterial = this.getCornerLightMaterial();
    
    // Render each corner light
    for (const pos of cornerPositions) {
      s.pushMatrix();
        s.translate(xOff + pos.x, roofY + lightHeight/2, pos.z);
        s.scale(lightSize, lightHeight, lightSize);
        lightMaterial.apply();
        this.cornerLight.display();
      s.popMatrix();
    }
  }

  /**
   * Main display method - renders the complete building structure
   */
  display() {
    // Render three building modules: left side, central, right side
    this._drawModule(
      -(this.sideWidth/2 + this.centralWidth/2), // Left position
      this.sideFloors,
      this.sideWidth,
      this.sideDepth,
      false // Not central module
    );
    this._drawModule(
      0, // Central position
      this.centralFloors,
      this.centralWidth,
      this.centralDepth,
      true // Is central module
    );
    this._drawModule(
      this.sideWidth/2 + this.centralWidth/2, // Right position
      this.sideFloors,
      this.sideWidth,
      this.sideDepth,
      false // Not central module
    );
  }

  /**
   * Draw a single building module with windows, doors, and special features
   * @param {number} xOff - X offset for module positioning
   * @param {number} floors - Number of floors in this module
   * @param {number} width - Width of the module
   * @param {number} depth - Depth of the module
   * @param {boolean} isCentral - Whether this is the central module (has special features)
   */
  _drawModule(xOff, floors, width, depth, isCentral) {
    const s = this.scene;

    // Apply wall material and update shader uniforms if available
    this.wallMat.apply();
    
    if (this.useShader && this.wallShader) {
      try {
        this.wallShader.setUniformsValues({
          uBuildingColor: this.color,
          uSampler2: 0
        });
      } catch (error) {
        // Shader uniform update failed, disable shader
        this.useShader = false;
      }
    }

    // Render main building block
    s.pushMatrix();
      s.translate(xOff, floors*this.floorH/2, 0);
      s.scale(width, floors*this.floorH, depth);
      this.cube.display();
    s.popMatrix();

    // Render windows on front face
    for (let f = 0; f < floors; f++) {
      // Skip ground floor of central module (has door instead)
      if (isCentral && f === 0) continue;
      
      const y = f*this.floorH + this.floorH/2;
      for (let w = 0; w < this.windowsPerFloor; w++) {
        const x = xOff - width/2 + (w+0.5)*(width/this.windowsPerFloor);
        const z = depth / 2 + 0.01; // Slight offset from wall
        
        s.pushMatrix();
          s.translate(x, y, z);
          this.windowQuad.display();
        s.popMatrix();
      }
    }

    // Central module special features
    if (isCentral) {
      // Entrance door
      const DOOR_WIDTH = 1.2;
      const DOOR_HEIGHT = 1.4;

      s.pushMatrix();
      s.translate(xOff, DOOR_HEIGHT / 2 + 0.18, depth / 2 + 0.02);
      s.scale(DOOR_WIDTH, DOOR_HEIGHT, 0.1);
        this.windowQuad.appearance.setTexture(this.doorTexture);
        this.windowQuad.display();
      s.popMatrix();

      // Building sign (BOMBEIROS)
      const SIGN_WIDTH = 1.2;
      const SIGN_HEIGHT = 0.5;

      s.pushMatrix();
      s.translate(xOff, this.floorH*1.05, depth / 2 + 0.03);
        s.scale(SIGN_WIDTH, SIGN_HEIGHT, 1);
        this.windowQuad.appearance.setTexture(this.signTexture);
        this.windowQuad.display();
        // Restore window texture
        this.windowQuad.appearance.setTexture(this.windowTexture);
      s.popMatrix();

      // Animated helipad with dynamic texture
      const roofY = floors*this.floorH + 0.05;
      s.pushMatrix();
        s.translate(xOff, roofY, 0);
        s.rotate(-Math.PI/2, 1, 0, 0); // Make horizontal
        s.scale(depth*0.6, depth*0.6, 1);
        
        // Apply appropriate helipad material based on helicopter state
        const helipadMaterial = this.getCurrentHelipadMaterial();
        helipadMaterial.apply();
        
        this.circle.display();
      s.popMatrix();

      // Display animated corner lights around helipad
      this.displayCornerLights(xOff, roofY);
    }
  }
}