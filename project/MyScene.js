import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture } from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyPanorama } from "./MyPanorama.js";
import { MyBuilding } from "./MyBuilding.js";
import { MyForest } from "./MyForest.js";
import { MyHeli } from './MyHeli.js';
import { MyFire } from './MyFire.js';
import { MyLake } from './MyLake.js';

/**
 * MyScene - Main scene controller for the fire fighting helicopter simulation
 * 
 * Features:
 * - Fire station building with animated helipad
 * - Helicopter with realistic flight physics and fire fighting capabilities
 * - Forest environment with randomly generated fires
 * - Lake for water collection
 * - Comprehensive fire fighting system with continuous water effects
 * - Dynamic fire generation and management
 * - Real-time fire extinguishing with visual feedback
 * - UPDATED: Enhanced helicopter state management for separate helipad/lake operations
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
    window.myScene = this;
    this.speedFactor = 1.0; // Global speed multiplier for helicopter
  }

  /**
   * Initialize the scene with all components and systems
   * @param {CGFapplication} application - The CGF application instance
   */
  init(application) {
    super.init(application);
    this.setUpdatePeriod(40); // 50fps update rate

    this.initCameras();
    this.initLights();
    this.scaleFactor = 3.0; // Global scale factor for building and forest
    
    // Configure rendering pipeline
    this.gl.clearColor(0, 0, 0, 1.0);
    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    // Load all textures
    this.initTextures();
    
    // Initialize scene appearances
    this.initAppearances();

    // Initialize scene objects
    this.initSceneObjects();
    
    // Initialize fire fighting system
    this.initFireSystem();

    // Configure GUI elements visibility
    this.views();
    this.enableTextures(true);
    this.init_keys(); // Setup keyboard controls
  }

  /**
   * Load all textures used in the scene
   */
  initTextures() {
    this.panoramaTexture = new CGFtexture(this, "images/panorama.jpg");
    this.earthTexture = new CGFtexture(this, "images/earth.jpg");
    this.grassTexture = new CGFtexture(this, "images/grass.png");
    this.windowTexture  = new CGFtexture(this, "images/window.jpg");
    this.signTexture    = new CGFtexture(this, "images/sign.jpg");
    this.helipadTexture = new CGFtexture(this, "images/helipad.jpg");
    this.helipadUpTexture = new CGFtexture(this, "images/helipad_up.jpg");
    this.helipadDownTexture = new CGFtexture(this, "images/helipad_down.jpg");
    this.doorTexture = new CGFtexture(this, "images/door.png");
    this.leavesTexture = new CGFtexture(this, "images/folhas.png");
    this.trunkTexture = new CGFtexture(this, "images/tronco.png");
    this.wallMapTexture = new CGFtexture(this, "images/wallMap.png");
    this.waterTexture = new CGFtexture(this, "images/waterTex.jpg");
    this.waterMap = new CGFtexture(this, "images/waterMap.jpg");
  }

  /**
   * Initialize material appearances
   */
  initAppearances() {
    // Grass appearance for ground plane
    this.grassAppearance = new CGFappearance(this);
    this.grassAppearance.setTexture(this.grassTexture);
    this.grassAppearance.setTextureWrap('REPEAT', 'REPEAT');
    this.grassAppearance.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.grassAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
  }

  /**
   * Initialize all scene objects
   */
  initSceneObjects() {
    // Basic scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.plane = new MyPlane(this, 64);
    this.sphere = new MySphere(this, 50, 50);
    this.panorama = new MyPanorama(this, this.panoramaTexture);
    
    // Lake for water collection
    this.lake = new MyLake(this, this.waterTexture, this.waterMap);
    
    // Forest environment
    this.numTrees = 50;
    this.forest = new MyForest(this, 5, 4, 40, 30, this.numTrees);
    
    // Fire station building
    this.initBuilding();
    
    // Update methods for dynamic rebuilding
    this.setupUpdateMethods();
  }

  /**
   * Initialize the fire station building with all components
   */
  initBuilding() {
    this.building = new MyBuilding(
      this,
      12,                        // Total width across all modules
      2,                         // Floors in side modules
      2,                         // Windows per floor
      this.windowTexture,        // Window texture
      this.doorTexture,          // Door texture 
      this.signTexture,          // Building sign texture
      this.helipadTexture,       // Default helipad texture
      this.helipadUpTexture,     // Takeoff helipad texture
      this.helipadDownTexture,   // Landing helipad texture
      this.wallMapTexture,       // Wall brick texture
      [0.98, 0.5, 0.45, 1.0]     // Building color (warm brick)
    );

    // Configure building parameters for GUI
    this.sideFloors = 2;
    this.windowsPerFloor = 2;
    
    // Get helipad position for helicopter initialization
    this.helipadPosition = this.building.getHelipadPosition();
    this.helipadPosition.y *= this.scaleFactor;
    
    // Initialize helicopter at helipad
    this.heli = new MyHeli(this, this.helipadPosition);
    this.heli.speedFactor = () => this.speedFactor;
  }

  /**
   * Setup dynamic update methods for GUI controls
   */
  setupUpdateMethods() {
    // Building update method for GUI modifications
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
        this.helipadUpTexture,
        this.helipadDownTexture,
        this.wallMapTexture,
        [0.98, 0.5, 0.45, 1.0]
      );

      // Update helipad position and reset helicopter
      this.helipadPosition = this.building.getHelipadPosition();
      this.helipadPosition.y *= this.scaleFactor;
      this.heli = new MyHeli(this, this.helipadPosition);
      this.heli.speedFactor = () => this.speedFactor;
      this.heli.setFiresArray(this.fires);
    };

    // Forest update method for GUI modifications
    this.updateForest = () => {
        this.forest = new MyForest(this, 5, 4, 40, 30, this.numTrees);
        
        // Regenerate fires after forest update
        this.fires = [];
        setTimeout(() => {
            this.generateFires();
            if (this.heli) {
                this.heli.setFiresArray(this.fires);
            }
        }, 200);
    };
  }

  /**
   * Initialize the fire fighting system
   */
  initFireSystem() {
    this.fires = [];
    this.baseFireIntensity = 2.7; // Starting fire intensity
    this.extinguishedFires = []; // Statistics tracking

    // Generate fires after forest has time to initialize
    setTimeout(() => {
        this.generateFires();
        if (this.heli) {
            this.heli.setFiresArray(this.fires);
        }
    }, 300);

    // Restart fires method for GUI button
    this.restartFires = () => {
        this.extinguishedFires = [];
        this.generateFires();
        if (this.heli) {
            this.heli.setFiresArray(this.fires);
        }
    };
  }

  /**
   * Check if helicopter is actively dropping water
   * @returns {boolean} True if water is being dropped
   */
  isHelicopterDroppingWater() {
    return this.heli && this.heli.isDripping;
  }

  /**
   * Generate fires throughout the forest environment
   * Creates realistic fire distribution with proper spacing
   */
  generateFires() {
    this.fires = []; // Clear existing fires
    
    if (!this.forest || !this.forest.trees || this.forest.trees.length === 0) {
        // Forest not ready or no trees available
        return;
    }
    
    // Extract tree positions for fire placement
    let treePositions = [];
    
    if (Array.isArray(this.forest.trees) && this.forest.trees.length > 0) {
        treePositions = this.forest.trees.map(treeObj => ({
            x: treeObj.x || 0,
            z: treeObj.z || 0
        }));
    } else {
        // Fallback: generate positions based on forest parameters
        const areaWidth = 40, areaDepth = 30;
        const numTrees = this.numTrees || 50;
        
        for (let i = 0; i < numTrees; i++) {
            treePositions.push({
                x: (Math.random() - 0.5) * areaWidth,
                z: (Math.random() - 0.5) * areaDepth
            });
        }
    }
    
    if (treePositions.length === 0) {
        return; // No positions available
    }
    
    // Calculate number of fires (approximately 20% of trees)
    const firePercentage = 0.20;
    this.numFires = Math.max(3, Math.floor(treePositions.length * firePercentage));
    
    // Randomly select trees for fire placement
    const shuffledIndices = Array.from({length: treePositions.length}, (_, i) => i)
        .sort(() => Math.random() - 0.5)
        .slice(0, this.numFires);
    
    // Create fires at selected positions
    for (let i = 0; i < shuffledIndices.length; i++) {
        const treeIndex = shuffledIndices[i];
        const treePos = treePositions[treeIndex];
        
        // Add random offset from tree position for variety
        const firePosition = {
            x: treePos.x + (Math.random() - 0.5) * 3.0,
            z: treePos.z + (Math.random() - 0.5) * 3.0
        };
        
        // Ensure minimum distance between fires
        let validPosition = false;
        let attempts = 0;
        while (!validPosition && attempts < 20) {
            validPosition = true;
            for (let existingFire of this.fires) {
                const dx = firePosition.x - existingFire.position.x;
                const dz = firePosition.z - existingFire.position.z;
                const distance = Math.sqrt(dx * dx + dz * dz);
                if (distance < 4.0) { // Minimum 4 units apart
                    firePosition.x = treePos.x + (Math.random() - 0.5) * 5.0;
                    firePosition.z = treePos.z + (Math.random() - 0.5) * 5.0;
                    validPosition = false;
                    break;
                }
            }
            attempts++;
        }
        
        // Create fire object with properties
        const fireScale = 0.8 + Math.random() * 0.6; // Scale variation
        
        try {
            const fireObj = {
                fire: new MyFire(this, this.baseFireIntensity),
                position: firePosition,
                scale: fireScale,
                intensity: this.baseFireIntensity, // Track current intensity
                treeIndex: treeIndex,
                id: i,
                originalPosition: { ...firePosition }
            };
            
            this.fires.push(fireObj);
            
        } catch (error) {
            // Fire creation failed, skip this fire
            continue;
        }
    }
  }

  /**
   * Update all fires in the scene with water effects and removal
   * @param {number} deltaTime - Time elapsed since last update
   */
  updateFires(deltaTime) {
    if (!this.fires || this.fires.length === 0) return;

    const isWaterDropping = this.isHelicopterDroppingWater();
    let extinguishedCount = 0;

    // Update all active fires
    for (let fireObj of this.fires) {
      if (fireObj && fireObj.fire) {
        // Update fire with current water dropping state
        fireObj.fire.update(deltaTime, isWaterDropping);
        
        // Check if fire intensity has decreased enough to reduce integer intensity
        const currentVisualIntensity = fireObj.fire.getCurrentVisualIntensity();
        const targetIntensity = Math.floor(currentVisualIntensity);
        
        if (targetIntensity < fireObj.intensity) {
          fireObj.intensity = targetIntensity;
          
          // Extinguish fire if intensity reaches 0
          if (fireObj.intensity <= 0) {
            fireObj.fire.extinguish();
            extinguishedCount++;
          }
        }
      }
    }

    // Remove completely extinguished fires after fade-out animation
    const activeFires = [];
    
    for (let fireObj of this.fires) {
      if (fireObj && fireObj.fire) {
        if (fireObj.fire.canBeRemoved()) {
          // Fire animation complete, add to statistics
          this.extinguishedFires.push({
            id: fireObj.id,
            position: fireObj.position,
            extinguishedTime: Date.now()
          });
        } else {
          // Fire still active or animating
          activeFires.push(fireObj);
        }
      }
    }

    // Update fires array
    this.fires = activeFires;
  }

  /**
   * Initialize keyboard event listeners
   */
  init_keys() {
    this.activeKeys = {};

    document.addEventListener('keydown', (e) => {
      this.activeKeys[e.code] = true;
    });
      
    document.addEventListener('keyup', (e) => {
      this.activeKeys[e.code] = false;
    });
  }

  /**
   * Configure initial visibility settings for scene elements
   */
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

  /**
   * Initialize scene lighting
   */
  initLights() {
    this.lights[0].setPosition(15, 0, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }

  /**
   * Initialize camera system
   */
  initCameras() {
    this.camera = new CGFcamera(
      0.6,
      0.1,
      1000,
      vec3.fromValues(15, 100, 100),
      vec3.fromValues(0, 0, 0)
    );
  }

  /**
   * UPDATED: Determine helicopter state specifically for building helipad signaling
   * Only reacts to helipad-related operations, ignoring lake operations
   * @returns {string} Helicopter state for building systems ('idle', 'takingOff', 'landing')
   */
  getHelicopterState() {
    if (!this.heli) return 'idle';
    
    // Use the new specific helipad operational state
    return this.heli.getHelipadOperationalState();
  }

  /**
   * Main update loop - called every frame
   * @param {number} t - Current time in milliseconds
   */
  update(t) {
    if (!this.lastUpdateTime) {
      this.lastUpdateTime = t;
      return;  // Skip first frame to avoid large deltaTime
    }
    const deltaTime = Math.min(t - this.lastUpdateTime, 50); // Cap at 50ms to avoid jumps
    this.lastUpdateTime = t;

    // Update water effects in lake
    if (this.showLake && this.lake) {
      this.lake.update(deltaTime);
    }

    // Update building animations based on helicopter state
    if (this.showBuilding && this.building) {
      const helicopterState = this.getHelicopterState();
      this.building.update(deltaTime, helicopterState);
    }

    // Update fire system with extinguishing mechanics
    if (this.showFire) {
      this.updateFires(deltaTime);
    }

    // Update helicopter systems and handle controls
    if (this.showHeli && this.heli) {
      this.heli.speedFactor = this.speedFactor;

      // Process movement controls
      if (this.activeKeys['KeyW']) this.heli.moveForward();
      if (this.activeKeys['KeyS']) this.heli.moveBackward();
      if (this.activeKeys['KeyA']) this.heli.turnLeft();
      if (this.activeKeys['KeyD']) this.heli.turnRight();
      
      // Process takeoff/landing controls
      if (this.activeKeys['KeyP'] && !this.activeKeys['KeyL']) this.heli.takeOff();
      if (this.activeKeys['KeyL'] && !this.activeKeys['KeyP']) this.heli.land();
      
      // Process reset control
      if (this.activeKeys['KeyR']) this.heli.resetPosition();
      
      // Process water dropping control (with debouncing)
      if (this.activeKeys['KeyO'] && !this.lastKeyOPressed) {
        if (this.heli.bucketFull) {
          this.heli.dropWater();
        }
      }
      this.lastKeyOPressed = this.activeKeys['KeyO'] || false;

      // Update helicopter physics and systems
      this.heli.update(deltaTime);
    }
  }

  /**
   * Get current fire fighting statistics
   * @returns {object} Statistics object with fire fighting progress
   */
  getFireFightingStats() {
    return {
      activeFires: this.fires.length,
      extinguishedFires: this.extinguishedFires.length,
      totalFires: this.fires.length + this.extinguishedFires.length,
      completionPercentage: this.extinguishedFires.length / (this.fires.length + this.extinguishedFires.length) * 100
    };
  }

  /**
   * Set default material appearance
   */
  setDefaultAppearance() {
    this.setAmbient(0.5, 0.5, 0.5, 1.0);
    this.setDiffuse(0.5, 0.5, 0.5, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
  }

  /**
   * Main display method - renders the complete scene
   */
  display() {
    // Clear buffers and setup projection
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

    this.updateProjectionMatrix();
    this.loadIdentity();
    this.applyViewMatrix();

    // Render panoramic background
    if (this.showPanorama) {
      this.pushMatrix();
      this.panorama.display();
      this.popMatrix();
    }

    // Render coordinate axes for debugging
    if (this.showAxis) {
      this.pushMatrix();
      this.setDefaultAppearance();
      this.axis.display();
      this.popMatrix();
    }
    
    // Render grass ground plane
    if (this.showGrass) {
      this.pushMatrix();
      this.translate(0, 0, 0);
      this.scale(600, 1, 600);
      this.rotate(-Math.PI / 2, 1, 0, 0);
      this.grassAppearance.apply();
      this.plane.display();
      this.popMatrix();
    }
   
    // Render fire station building
    if (this.showBuilding) {
      this.pushMatrix();
      this.translate(0, 0, 0);
      this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);  
      this.building.display();
      this.popMatrix();
    }

    // Render lake for water collection
    if (this.showLake) {
      this.pushMatrix();
      this.translate(0, 0.1, 55); // Positioned in front of building
      this.rotate(-Math.PI / 2, 1, 0, 0); // Make horizontal
      this.scale(25, 25, 1); // Circular lake
      this.lake.display();
      this.popMatrix();
    }

    // Render forest environment
    if (this.showForest) {
      this.pushMatrix();
      this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);
      this.translate(-10, -0.5, -20);
      this.forest.display();
      this.popMatrix();
    }

    // Render helicopter
    if (this.showHeli) {
      this.pushMatrix();
      this.heli.display();
      this.popMatrix();
    }

    // Render fires with realistic positioning and effects
    if (this.showFire && this.fires && this.fires.length > 0) {
      // Store current OpenGL state
      const currentBlendEnabled = this.gl.isEnabled(this.gl.BLEND);
      const currentDepthMask = this.gl.getParameter(this.gl.DEPTH_WRITEMASK);
      
      this.pushMatrix();
      
      // Apply forest transformations for proper fire positioning
      this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);
      this.translate(-10, -0.5, -20);
      
      // Render each fire
      for (let i = 0; i < this.fires.length; i++) {
        const fireObj = this.fires[i];
        if (fireObj && fireObj.fire) {
          this.pushMatrix();
          
          // Position the fire
          this.translate(fireObj.position.x, 0, fireObj.position.z);
          
          // Apply fire scaling
          this.scale(fireObj.scale, fireObj.scale, fireObj.scale);
          
          // Add slight rotation for variety
          this.rotate(fireObj.id * 0.3, 0, 1, 0);
          
          // Display fire with all effects
          fireObj.fire.display();
          
          this.popMatrix();
        }
      }
      
      this.popMatrix();
      
    } else if (this.showFire) {
      // Handle case when no fires are active
      // Could regenerate fires or show completion message
      if (!this.fires || this.fires.length === 0) {
        if (this.extinguishedFires.length === 0) {
          // No fires at all - attempt regeneration occasionally
          if (!this.lastFireCheck || Date.now() - this.lastFireCheck > 5000) {
            this.lastFireCheck = Date.now();
            this.generateFires();
            if (this.heli) {
              this.heli.setFiresArray(this.fires);
            }
          }
        }
        // If extinguishedFires.length > 0, all fires have been successfully extinguished
      }
    }
  }
}