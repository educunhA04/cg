import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MyWindow } from './MyWindow.js';
import { MyCube }   from './MyCube.js';
import { MyCircle } from './MyCircle.js';

export class MyBuilding extends CGFobject {
  /**
   * @param {CGFscene} scene
   * @param {number} totalWidth 
   * @param {number} sideFloors    
   * @param {number} windowsPerFloor    
   * @param {CGFtexture} windowTexture   
   * @param {CGFtexture} doorTexture
   * @param {CGFtexture} signTexture   
   * @param {CGFtexture} helipadTexture  
   * @param {CGFtexture} helipadUpTexture
   * @param {CGFtexture} helipadDownTexture
   * @param {CGFtexture} wallMapTexture  
   * @param {number[]} color             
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

    // parameters
    this.totalWidth      = totalWidth;
    this.sideFloors      = sideFloors;
    this.centralFloors   = sideFloors + 1;
    this.windowsPerFloor = windowsPerFloor;
    this.windowTexture  = windowTexture;
    this.doorTexture    = doorTexture;
    this.signTexture    = signTexture;
    this.helipadTexture = helipadTexture;
    this.helipadUpTexture = helipadUpTexture;
    this.helipadDownTexture = helipadDownTexture;
    this.wallMapTexture = wallMapTexture;
    this.color          = color;

    // Helipad animation state
    this.time = 0;
    this.helicopterState = 'idle'; // 'idle', 'takingOff', 'landing'
    this.textureBlinkSpeed = 0.003; // Texture blink frequency
    this.lightPulseSpeed = 0.004;   // Light pulse frequency

    // derived dimensions
    const sideToCentralRatio = 0.6;
    this.centralWidth = totalWidth / (1 + 2 * sideToCentralRatio);
    this.sideWidth = this.centralWidth * sideToCentralRatio;

    this.centralDepth = 7;
    this.sideDepth = this.centralDepth * 0.75;
    this.floorH       = 2.0;                      

    // sub-objects
    this.windowQuad = new MyWindow(scene, 1, 1.2, this.windowTexture);
    this.cube       = new MyCube(scene);
    this.circle     = new MyCircle(scene, 64);

    // Corner light objects (small cubes)
    this.cornerLight = new MyCube(scene);

    this.initializeMaterials();
  }

  initializeMaterials() {
    // Try to create wall shader, fallback to basic material if failed
    this.wallShader = null;
    this.useShader = false;

    // Try to import and use CGFshader
    try {
      const CGFModule = window.CGF || {};
      const CGFshader = CGFModule.CGFshader;
      
      if (CGFshader && typeof CGFshader === 'function') {
        this.wallShader = new CGFshader(this.scene.gl, "shaders/wall.vert", "shaders/wall.frag");
        this.useShader = true;
        console.log('Wall shader loaded successfully');
      } else {
        throw new Error('CGFshader not available');
      }
    } catch (error) {
      console.warn('Failed to load wall shader:', error.message);
      console.log('Falling back to basic textured material');
      this.useShader = false;
    }

    // wall material
    this.wallMat = new CGFappearance(this.scene);
    
    if (this.useShader && this.wallShader) {
      try {
        this.wallMat.setShader(this.wallShader);
        this.wallMat.setTexture(this.wallMapTexture);
        this.wallMat.setTextureWrap('REPEAT', 'REPEAT');
      } catch (error) {
        console.warn('Failed to set shader on material:', error);
        this.useShader = false;
        this.setupBasicMaterial();
      }
    } else {
      this.setupBasicMaterial();
    }

    // Helipad materials for different states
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

    // Corner light materials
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

  setupBasicMaterial() {
    // Fallback to basic textured material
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
   * Update method to receive helicopter state and time for animations
   * @param {number} deltaTime - Time elapsed since last update
   * @param {string} helicopterState - Current helicopter state ('idle', 'takingOff', 'landing')
   */
  update(deltaTime, helicopterState = 'idle') {
    this.time += deltaTime;
    this.helicopterState = helicopterState;
  }

  getHelipadPosition() {
    return {
      x: 0, // Central module is always at x=0
      y: this.centralFloors * this.floorH + 0.05, // Roof position
      z: 0  // Centered in depth
    };
  }

  /**
   * Get the appropriate helipad material based on current state and time
   */
  getCurrentHelipadMaterial() {
    if (this.helicopterState === 'idle') {
      return this.helipadMat;
    }
    
    // Calculate blink effect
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
   * Get the corner light material with pulsating emission
   */
  getCornerLightMaterial() {
    if (this.helicopterState === 'idle') {
      return this.lightOffMat;
    }
    
    // Calculate sinusoidal pulse for emission
    const pulseIntensity = (Math.sin(this.time * this.lightPulseSpeed) + 1) * 0.5; // 0 to 1
    const emissionIntensity = 0.3 + pulseIntensity * 0.7; // 0.3 to 1.0
    
    // Update emission properties
    this.lightOnMat.setEmission(
      emissionIntensity, 
      emissionIntensity * 0.2, 
      emissionIntensity * 0.2, 
      1
    );
    
    return this.lightOnMat;
  }

  /**
   * Display corner lights around the helipad
   */
  displayCornerLights(xOff, roofY) {
    const s = this.scene;
    const helipadRadius = this.centralDepth * 0.6 * 0.5; // Half the helipad diameter
    const lightSize = 0.15;
    const lightHeight = 0.1;
    
    const cornerPositions = [
      { x: helipadRadius * 0.7, z: helipadRadius * 0.7 },   // Front-right
      { x: -helipadRadius * 0.7, z: helipadRadius * 0.7 },  // Front-left
      { x: helipadRadius * 0.7, z: -helipadRadius * 0.7 },  // Back-right
      { x: -helipadRadius * 0.7, z: -helipadRadius * 0.7 }  // Back-left
    ];
    
    const lightMaterial = this.getCornerLightMaterial();
    
    for (const pos of cornerPositions) {
      s.pushMatrix();
        s.translate(xOff + pos.x, roofY + lightHeight/2, pos.z);
        s.scale(lightSize, lightHeight, lightSize);
        lightMaterial.apply();
        this.cornerLight.display();
      s.popMatrix();
    }
  }

  display() {
    this._drawModule(
      -(this.sideWidth/2 + this.centralWidth/2),
      this.sideFloors,
      this.sideWidth,
      this.sideDepth,
      false
    );
    this._drawModule(
      0,
      this.centralFloors,
      this.centralWidth,
      this.centralDepth,
      true
    );
    this._drawModule(
      this.sideWidth/2 + this.centralWidth/2,
      this.sideFloors,
      this.sideWidth,
      this.sideDepth,
      false
    );
  }

  _drawModule(xOff, floors, width, depth, isCentral) {
    const s = this.scene;

    // Apply the wall material (with or without shader)
    this.wallMat.apply();
    
    // Update shader uniforms only if shader is being used
    if (this.useShader && this.wallShader) {
      try {
        this.wallShader.setUniformsValues({
          uBuildingColor: this.color,
          uSampler2: 0
        });
      } catch (error) {
        console.warn('Failed to set shader uniforms:', error);
        this.useShader = false;
      }
    }

    // main block
    s.pushMatrix();
      s.translate(xOff, floors*this.floorH/2, 0);
      s.scale(width, floors*this.floorH, depth);
      this.cube.display();
    s.popMatrix();

    // windows in front
    for (let f = 0; f < floors; f++) {
      if (isCentral && f === 0) continue; // skip central ground floor
      const y = f*this.floorH + this.floorH/2;
      for (let w = 0; w < this.windowsPerFloor; w++) {
        const x = xOff - width/2 + (w+0.5)*(width/this.windowsPerFloor);
        const z = depth / 2 + 0.01;
        s.pushMatrix();
          s.translate(x, y, z);
          this.windowQuad.display();
        s.popMatrix();
      }
    }

    if (isCentral) {
      // door
      const DOOR_WIDTH = 1.2;
      const DOOR_HEIGHT = 1.4;

      s.pushMatrix();
      s.translate(xOff, DOOR_HEIGHT / 2 + 0.18, depth / 2 + 0.02);
      s.scale(DOOR_WIDTH, DOOR_HEIGHT, 0.1);
        this.windowQuad.appearance.setTexture(this.doorTexture);
        this.windowQuad.display();
      s.popMatrix();

      // BOMBEIROS sign
      const SIGN_WIDTH = 1.2;
      const SIGN_HEIGHT = 0.5;

      s.pushMatrix();
      s.translate(xOff, this.floorH*1.05, depth / 2 + 0.03);
        s.scale(SIGN_WIDTH, SIGN_HEIGHT, 1);
        this.windowQuad.appearance.setTexture(this.signTexture);
        this.windowQuad.display();
        this.windowQuad.appearance.setTexture(this.windowTexture);
      s.popMatrix();

      // Enhanced helipad with dynamic texture
      const roofY = floors*this.floorH + 0.05;
      s.pushMatrix();
        s.translate(xOff, roofY, 0);
        s.rotate(-Math.PI/2, 1, 0, 0);
        s.scale(depth*0.6, depth*0.6, 1);
        
        // Apply the appropriate helipad material based on current state
        const helipadMaterial = this.getCurrentHelipadMaterial();
        helipadMaterial.apply();
        
        this.circle.display();
      s.popMatrix();

      // Display corner lights around helipad
      this.displayCornerLights(xOff, roofY);
    }
  }
}