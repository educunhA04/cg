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
    this.wallMapTexture = wallMapTexture;
    this.color          = color;

    // derived dimensions
    const sideToCentralRatio = 0.6; // Use 0.6 or adjust as needed (0.5 = half, 0.75 = 75%)
    this.centralWidth = totalWidth / (1 + 2 * sideToCentralRatio);
    this.sideWidth = this.centralWidth * sideToCentralRatio;

    this.centralDepth = 7;
    this.sideDepth = this.centralDepth * 0.75;
    this.floorH       = 2.0;                      

    // sub-objects
    this.windowQuad = new MyWindow(scene, 1, 1.2, this.windowTexture);
    this.cube       = new MyCube(scene);
    this.circle     = new MyCircle(scene, 64);

    this.initializeMaterials();
  }

  initializeMaterials() {
    // Try to create wall shader, fallback to basic material if failed
    this.wallShader = null;
    this.useShader = false;

    // Try to import and use CGFshader
    try {
      // Attempt to access CGFshader from the CGF library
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
      // Use brick shader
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

    // helipad material
    this.helipadMat = new CGFappearance(this.scene);
    this.helipadMat.setAmbient(1, 1, 1, 1);
    this.helipadMat.setDiffuse(1, 1, 1, 1);
    this.helipadMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.helipadMat.setShininess(10);
    this.helipadMat.setTexture(this.helipadTexture);
    this.helipadMat.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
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

  getHelipadPosition() {
    return {
      x: 0, // Central module is always at x=0
      y: this.centralFloors * this.floorH + 0.05, // Roof position
      z: 0  // Centered in depth
    };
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
        // Disable shader for future frames if it keeps failing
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

      // helipad
      const roofY = floors*this.floorH + 0.05;
      s.pushMatrix();
        s.translate(xOff, roofY, 0);
        s.rotate(-Math.PI/2, 1, 0, 0);
        s.scale(depth*0.6, depth*0.6, 1);
        this.helipadMat.apply();
        this.circle.display();
      s.popMatrix();
    }
  }
}
