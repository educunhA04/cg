generateFires() {
    this.fires = [];
    
    // Number of fires proportional to BOTH number of trees AND fire intensity
    // Base formula: (trees / 10) * intensity, with min 1 and max reasonable limit
    const baseFires = Math.floor((this.numTrees / 10) * this.fireIntensity);
    this.numFires = Math.max(1, Math.min(baseFires, Math.floor(this.numTrees / 3))); // Cap at 1/3 of trees
    
    // Get tree positions from the forest
    const treePositions = this.forest.trees.map(treeObj => ({
      x: treeObj.x,
      z: treeObj.z
    }));
    
    if (treePositions.length === 0) return; // No trees, no fires
    
    const minDistance = 6; // Minimum distance between fires
    
    for (let i = 0; i < this.numFires; i++) {
      let position;
      let attempts = 0;
      
      // Try to find a good fire position near trees
      do {
        // Pick a random tree as base location
        const randomTree = treePositions[Math.floor(Math.random() * treePositions.length)];
        
        // Add some offset from the tree (fire spreads from tree)
        const offsetRadius = 1 + Math.random() * 3; // 1-4 units from tree
        const offsetAngle = Math.random() * Math.PI * 2;
        
        position = {
          x: randomTree.x + Math.cos(offsetAngle) * offsetRadius,
          z: randomTree.z + Math.sin(offsetAngle) * offsetRadius
        };
        
        attempts++;
      } while (attempts < 50 && this.fires.some(fire => {
        const dx = fire.position.x - position.x;
        const dz = fire.position.z - position.z;
        return Math.sqrt(dx * dx + dz * dz) < minDistance;
      }));
      
      // Create fire with intensity-based properties
      const fireIntensityVariation = this.fireIntensity * (0.7 + Math.random() * 0.6); // Vary around base intensity
      const scale = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
      
      this.fires.push({
        fire: new MyFire(this, fireIntensityVariation),
        position: position,
        scale: scale,
        intensity: fireIntensityVariation
      });
    }
  }import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture } from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyPanorama } from "./MyPanorama.js";
import { MyBuilding } from "./MyBuilding.js";
import { MyForest } from "./MyForest.js";
import { MyHeli } from './MyHeli.js';
import { MyFire } from './MyFire.js';
import { MyLake } from './MyLake.js';


/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
    window.myScene = this;
    this.speedFactor = 1.0; // Valor padrão

  }

  init(application) {
    super.init(application);
    this.setUpdatePeriod(40); // milliseconds (50fps)

    this.initCameras();
    this.initLights();
    this.scaleFactor = 3.0;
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
    this.leavesTexture = new CGFtexture(this, "images/folhas.png");
    this.trunkTexture = new CGFtexture(this, "images/tronco.png");

    // Water textures for lake
    this.waterTexture = new CGFtexture(this, "images/waterTex.jpg");
    this.waterMap = new CGFtexture(this, "images/waterMap.jpg");

    // Appearances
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
    
    // Lake
    this.lake = new MyLake(this, this.waterTexture, this.waterMap);
    
    // Initialize numTrees before forest creation
    this.numTrees = 50;     
    this.forest = new MyForest(this, 5, 4, 40, 30, this.numTrees); // Forest
    
    this.building = new MyBuilding(
      this,
      12,                    // total width across all 3 modules
      2,                     // floors in each side module
      2,                     // WINDOWS PER FLOOR → exactly two windows each level
      this.windowTexture,    // window quad texture
      this.doorTexture,      // door texture 
      this.signTexture,      // "BOMBEIROS" sign texture
      this.helipadTexture,   // helipad "H" texture
      [0.98, 0.5, 0.45, 1.0] // building wall color
    );

    // Updates
    // Update building
    this.sideFloors = 2;
    this.windowsPerFloor = 2;
    this.helipadPosition = { x: 0, y: 0, z: 0 };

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

      this.helipadPosition = this.building.getHelipadPosition();
      this.helipadPosition.y *= this.scaleFactor;
      this.heli = new MyHeli(this, this.helipadPosition);
      this.heli.speedFactor = () => this.speedFactor;
    };

    this.helipadPosition = this.building.getHelipadPosition();
    this.helipadPosition.y *= this.scaleFactor;
    
    // Update Forest
    this.updateForest = () => {
        this.forest = new MyForest(this, 5, 4, 40, 30, this.numTrees); // Create a forest with 5 rows, 4 columns, covering 40x30 area
    };
  
    // Helicopter
    this.heli = new MyHeli(this, this.helipadPosition);
    this.heli.speedFactor = () => this.speedFactor;

    // Fire - Initialize fires array and parameters
    this.fires = [];
    this.numFires = 5; // Número de focos de incêndio
    this.fireIntensity = 1.2;
    this.generateFires();

    this.views(); // Set elements to be displayed
    this.enableTextures(true); // Enable textures
    this.init_keys(); // keyboard listeners
  }

  generateFires() {
    this.fires = [];
    const forestArea = { width: 40, depth: 30 }; // Same as forest area
    const minDistance = 8; // Minimum distance between fires
    
    for (let i = 0; i < this.numFires; i++) {
      let position;
      let attempts = 0;
      
      // Try to find a position that doesn't overlap with other fires
      do {
        position = {
          x: (Math.random() - 0.5) * forestArea.width * 0.8,
          z: (Math.random() - 0.5) * forestArea.depth * 0.8
        };
        attempts++;
      } while (attempts < 50 && this.fires.some(fire => {
        const dx = fire.position.x - position.x;
        const dz = fire.position.z - position.z;
        return Math.sqrt(dx * dx + dz * dz) < minDistance;
      }));
      
      // Create fire with random properties
      const intensity = 0.8 + Math.random() * 1.0; // 0.8 to 1.8
      const scale = 0.7 + Math.random() * 0.8; // 0.7 to 1.5
      
      this.fires.push({
        fire: new MyFire(this, intensity),
        position: position,
        scale: scale,
        intensity: intensity
      });
    }
  }

  init_keys() {
    // Initialize activeKeys object
    this.activeKeys = {};

    // Initialize KeyListeners
    document.addEventListener('keydown', (e) => {
      this.activeKeys[e.code] = true;
      console.log('Key pressed:', e.code);
    });
      
    document.addEventListener('keyup', (e) => {
      this.activeKeys[e.code] = false;
    });
  }

  views() {
    this.showForest    = true;
    this.showAxis      = false;
    this.showPanorama  = true;
    this.showGrass     = true;
    this.showBuilding  = true;
    this.showHeli      = true;
    this.showFire      = true;
    this.showLake      = true;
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
      vec3.fromValues(15, 100, 100),
      vec3.fromValues(0, 0, 0)
    );
  }

  update(t) {
    if (!this.lastUpdateTime) {
      this.lastUpdateTime = t;
      return;  // Skip first frame to avoid large deltaTime
    }
    const deltaTime = Math.min(t - this.lastUpdateTime, 50); // Cap at 50ms to avoid jumps
    this.lastUpdateTime = t;

    // Update water shader timeFactor
    if (this.showLake && this.lake) {
      this.lake.update(deltaTime);
    }

    // Update fire animation
    if (this.showFire && this.fires) {
      for (let fireObj of this.fires) {
        if (fireObj && fireObj.fire) {  // Safety check
          fireObj.fire.setIntensity(fireObj.intensity * this.fireIntensity);
          fireObj.fire.update(deltaTime);
        }
      }
    }

    if (this.showHeli && this.heli) {
      this.heli.speedFactor = this.speedFactor;

      // Movement controls
      if (this.activeKeys['KeyW']) this.heli.moveForward();
      if (this.activeKeys['KeyS']) this.heli.moveBackward();
      if (this.activeKeys['KeyA']) this.heli.turnLeft();
      if (this.activeKeys['KeyD']) this.heli.turnRight();
      
      // Takeoff/Landing
      if (this.activeKeys['KeyP'] && !this.activeKeys['KeyL']) this.heli.takeOff();
      if (this.activeKeys['KeyL'] && !this.activeKeys['KeyP']) this.heli.land();
      
      // Reset position
      if (this.activeKeys['KeyR']) this.heli.resetPosition();
      
      // Pass deltaTime (in milliseconds) to helicopter
      this.heli.update(deltaTime);
    }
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
    
    // Grass Plane
    if (this.showGrass) {
      this.pushMatrix();
      this.translate(0, 0, 0);
      this.scale(600, 1, 600);
      this.rotate(-Math.PI / 2, 1, 0, 0);
      this.grassAppearance.apply();
      this.plane.display();
      this.popMatrix();
    }
   
    // Building
    if (this.showBuilding) {
      this.pushMatrix();
      this.translate(0, 0, 0);
      this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);  
      this.building.display();
      this.popMatrix();
    }

    // Lake (circular, positioned in front of hospital to the left)
    if (this.showLake) {
      this.pushMatrix();
      this.translate(-90, 0.1, -55); // Moved 70 left and 70 front
      this.rotate(-Math.PI / 2, 1, 0, 0); // Rotate to be horizontal first
      this.scale(25, 25, 1); // Perfect circle - equal X and Y scaling
      this.lake.display();
      this.popMatrix();
    }

    //Forest
    if (this.showForest) {
      this.pushMatrix();
      this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);
      this.translate(-10, -0.5, -20);
      this.forest.display();
      this.popMatrix();
    }

    //Heli
    if (this.showHeli) {
      this.pushMatrix();
      this.heli.display();
      this.popMatrix();
    }

    // Fires (positioned randomly in the forest)
    if (this.showFire && this.fires) {
      for (let fireObj of this.fires) {
        if (fireObj && fireObj.fire) {  // Safety check
          this.pushMatrix();
          this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);
          this.translate(-10, -0.5, -20); // Same base position as forest
          this.translate(fireObj.position.x, 0, fireObj.position.z);
          this.scale(fireObj.scale, fireObj.scale, fireObj.scale);
          fireObj.fire.display();
          this.popMatrix();
        }
      }
    }
  }
}