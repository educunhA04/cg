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
    this.color          = color;

    // derived dimensions
    this.centralWidth = totalWidth / 2.5;       
    this.sideWidth    = this.centralWidth * 0.75; 
    this.depth        = this.centralWidth;        
    this.floorH       = 2.0;                      

    // sub-objects
    this.windowQuad = new MyWindow(scene, 1, 1.2, this.windowTexture);
    this.cube       = new MyCube(scene);
    this.circle     = new MyCircle(scene, 64);


    // wall material
    this.wallMat = new CGFappearance(scene);
    this.wallMat.setAmbient(...this.color);
    this.wallMat.setDiffuse(...this.color);
    this.wallMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.wallMat.setShininess(10);

    // helipad material
    this.helipadMat = new CGFappearance(scene);
    this.helipadMat.setAmbient(1, 1, 1, 1);
    this.helipadMat.setDiffuse(1, 1, 1, 1);
    this.helipadMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.helipadMat.setShininess(10);
    this.helipadMat.setTexture(this.helipadTexture);
    this.helipadMat.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
  }

  display() {
    this._drawModule(
      -(this.sideWidth/2 + this.centralWidth/2),
      this.sideFloors,
      this.sideWidth,
      false
    );
    this._drawModule(
      0,
      this.centralFloors,
      this.centralWidth,
      true
    );
    this._drawModule(
      this.sideWidth/2 + this.centralWidth/2,
      this.sideFloors,
      this.sideWidth,
      false
    );
  }

  _drawModule(xOff, floors, width, isCentral) {
    const s = this.scene;

    this.wallMat.apply();

    // main block
    s.pushMatrix();
      s.translate(xOff, floors*this.floorH/2, 0);
      s.scale(width, floors*this.floorH, this.depth);
      this.cube.display();
    s.popMatrix();

    // windows in front
    for (let f = 0; f < floors; f++) {
      if (isCentral && f === 0) continue; // skip central ground floor
      const y = f*this.floorH + this.floorH/2;
      for (let w = 0; w < this.windowsPerFloor; w++) {
        const x = xOff - width/2 + (w+0.5)*(width/this.windowsPerFloor);
        const z = this.depth/2 + 0.01;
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
        s.translate(xOff, DOOR_HEIGHT / 2 + 0.18, this.depth / 2 + 0.02);
        s.scale(DOOR_WIDTH, DOOR_HEIGHT, 0.1); // Scale the door (width is 30% of module width, height is 80% of floor height, small depth)
        // Apply the window texture for the door
        this.windowQuad.appearance.setTexture(this.doorTexture);
        this.windowQuad.display(); // Display the window quad for the door
      s.popMatrix(); // Restore previous transformation matrix


      // BOMBEIROS sign
      const SIGN_WIDTH = 1.2;
      const SIGN_HEIGHT = 0.5;

      s.pushMatrix();
        s.translate(xOff, this.floorH*1.05, this.depth/2 + 0.03);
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
        s.scale(width*0.6, width*0.6, 1);
        this.helipadMat.apply();
        this.circle.display();
      s.popMatrix();
    }
  }
}
