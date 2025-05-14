import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture } from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyPanorama } from "./MyPanorama.js";
import { MyWindow } from "./MyWindow.js";
import { MyBuilding } from "./MyBuilding.js";
import { MyTree } from "./MyTree.js";
import { MyForest } from "./MyForest.js";


/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }

  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();

    // Background color
    this.gl.clearColor(0, 0, 0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    // Textures
    this.panoramaTexture = new CGFtexture(this, "images/panorama.jpg");
    this.earthTexture = new CGFtexture(this, "images/earth.jpg");
    this.grassTexture = new CGFtexture(this, "images/grass.png");
    this.windowTexture  = new CGFtexture(this, "images/window.jpg");
    this.signTexture    = new CGFtexture(this, "images/sign.jpg");
    this.helipadTexture = new CGFtexture(this, "images/helipad.jpg");
    this.doorTexture = new CGFtexture(this, "images/door.png");

    // Grass Appearance 
    // Grass Appearance
    this.grassAppearance = new CGFappearance(this);
    this.grassAppearance.setTexture(this.grassTexture);
    this.grassAppearance.setTextureWrap('REPEAT', 'REPEAT');
    this.grassAppearance.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.grassAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);

    // Initialize scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.plane = new MyPlane(this, 64);
    this.sphere = new MySphere(this, 50, 50);
    this.panorama = new MyPanorama(this, this.panoramaTexture);

    //Building
    this.building = new MyBuilding(
      this,
      12,                    // total width across all 3 modules
      2,                     // floors in each side module
      2,                     // WINDOWS PER FLOOR → exactly two windows each level
      this.windowTexture,    // window quad texture
      this.doorTexture,      // door texture 
      this.signTexture,      // “BOMBEIROS” sign texture
      this.helipadTexture,   // helipad “H” texture
      [0.98, 0.5, 0.45, 1.0] // building wall color
    );

    this.sideFloors = 2;
    this.windowsPerFloor = 2;

    this.updateBuilding = () => {
      const windowWidth = 2.5;
      const moduleCount = 3;
      const moduleWidth = this.windowsPerFloor * windowWidth;
      const totalWidth = moduleWidth * moduleCount;
    
      this.building = new MyBuilding(
        this,
        totalWidth,
        this.sideFloors,
        this.windowsPerFloor,
        this.windowTexture,
        this.doorTexture,
        this.signTexture,
        this.helipadTexture,
        [0.98, 0.5, 0.45, 1.0]
      );
    };
    
    // Tree
    this.tree = new MyTree(
      this,
      10,               // tilt angle
      'z',              // tilt axis
      0.4,              // trunk base radius
      5.0,              // total height
      [0.2, 0.6, 0.2]   // canopy color (RGB)
    );

    // Forest
    // Create a forest with 5 rows, 4 columns, covering 40x30 area
    this.forest = new MyForest(this, 5, 4, 40, 30);

    this.showForest = true;
    this.showAxis      = false;
    this.showPanorama  = true;
    this.showEarth     = false;
    this.showGrass     = true;
    this.showBuilding  = true;
    this.showTree = true;


    this.enableTextures(true);

    // Appearance
    // Earth Appearance
    this.earthAppearance = new CGFappearance(this);
    this.earthAppearance.setTexture(this.earthTexture);
    this.earthAppearance.setTextureWrap('REPEAT', 'REPEAT');

    // Grass Appearance
    this.grassAppearance = new CGFappearance(this);
    this.grassAppearance.setTexture(this.grassTexture);
    this.grassAppearance.setTextureWrap('REPEAT', 'REPEAT');
    this.grassAppearance.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.grassAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.setUpdatePeriod(50);
  }

  initLights() {
    this.lights[0].setPosition(15, 0, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }

  initCameras() {
    this.camera = new CGFcamera(
      0.6,
      0.1,
      1000,
      vec3.fromValues(50, 50, 50),
      vec3.fromValues(0, 0, 0)
    );
  }

  checkKeys() {
    var text = "Keys pressed: ";
    var keysPressed = false;

    // Check for key codes e.g. in https://keycode.info/
    if (this.gui.isKeyPressed("KeyW")) {
      text += " W ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyS")) {
      text += " S ";
      keysPressed = true;
    }

    if (keysPressed)
      console.log(text);
  }

  update(t) {
    this.checkKeys();
  }

  setDefaultAppearance() {
    this.setAmbient(0.5, 0.5, 0.5, 1.0);
    this.setDiffuse(0.5, 0.5, 0.5, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
  }

  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer every time we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

    // Initialize Model-View matrix as identity (no transformation)
    this.updateProjectionMatrix();
    this.loadIdentity();

    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Panorama
    if (this.showPanorama) {
      this.pushMatrix();
      this.panorama.display();
      this.popMatrix();
    }

    // Axis
    if (this.showAxis) {
      this.pushMatrix();
      this.setDefaultAppearance();
      this.axis.display();
      this.popMatrix();
    }
    

    // Earth Sphere
    if (this.showEarth) {
      this.pushMatrix();
      this.scale(5, 5, 5);
      this.earthAppearance.apply();
      this.sphere.display();
      this.popMatrix();
    }
    

    // Grass Plane
    if (this.showGrass) {
      this.pushMatrix();
      this.translate(0, 0, 0);
      this.scale(400, 1, 400);
      this.rotate(-Math.PI / 2, 1, 0, 0);
      this.grassAppearance.apply();
      this.plane.display();
      this.popMatrix();
    }
   
    // Building
    if (this.showBuilding) {
      this.pushMatrix();
      this.translate(0, 0, 0);
      this.building.display();
      this.popMatrix();
    }

    //Tree
    if (this.showTree) {
      this.pushMatrix();
      this.translate(-10, 0, -10); // Adjust position
      this.tree.display();
      this.popMatrix();
    }
    
    //Forest
    if (this.showForest) {
      this.pushMatrix();
      this.forest.display();
      this.popMatrix();
    }
  }
}
