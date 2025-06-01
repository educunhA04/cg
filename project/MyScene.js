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
    this.helipadUpTexture = new CGFtexture(this, "images/helipad_up.jpg");
    this.helipadDownTexture = new CGFtexture(this, "images/helipad_down.jpg");
    this.doorTexture = new CGFtexture(this, "images/door.png");
    this.leavesTexture = new CGFtexture(this, "images/folhas.png");
    this.trunkTexture = new CGFtexture(this, "images/tronco.png");

    // Wall texture for brick effect
    this.wallMapTexture = new CGFtexture(this, "images/wallMap.png");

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
    
    // Initialize forest with proper timing
    this.numTrees = 50;
    this.forest = new MyForest(this, 5, 4, 40, 30, this.numTrees);
    
    this.building = new MyBuilding(
      this,
      12,                    // total width across all 3 modules
      2,                     // floors in each side module
      2,                     // WINDOWS PER FLOOR → exactly two windows each level
      this.windowTexture,    // window quad texture
      this.doorTexture,      // door texture 
      this.signTexture,      // "BOMBEIROS" sign texture
      this.helipadTexture,   // helipad "H" texture
      this.helipadUpTexture, // helipad "UP" texture
      this.helipadDownTexture, // helipad "DOWN" texture
      this.wallMapTexture,   // wall brick texture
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
        this.helipadUpTexture,
        this.helipadDownTexture,
        this.wallMapTexture,
        [0.98, 0.5, 0.45, 1.0]
      );

      this.helipadPosition = this.building.getHelipadPosition();
      this.helipadPosition.y *= this.scaleFactor;
      this.heli = new MyHeli(this, this.helipadPosition);
      this.heli.speedFactor = () => this.speedFactor;
      
      // Connect helicopter to fire fighting system
      this.heli.setFiresArray(this.fires);
    };

    this.helipadPosition = this.building.getHelipadPosition();
    this.helipadPosition.y *= this.scaleFactor;
    
    // Update Forest - FIXED
    this.updateForest = () => {
        console.log("Updating forest...");
        this.forest = new MyForest(this, 5, 4, 40, 30, this.numTrees);
        
        // Clear existing fires and regenerate after short delay
        this.fires = [];
        setTimeout(() => {
            console.log("Regenerating fires after forest update...");
            this.generateFires();
            // Reconnect helicopter to updated fires
            if (this.heli) {
                this.heli.setFiresArray(this.fires);
            }
        }, 200);
    };
  
    // Helicopter
    this.heli = new MyHeli(this, this.helipadPosition);
    this.heli.speedFactor = () => this.speedFactor;

    // Fire - Initialize fires array and parameters - ENHANCED FOR FIRE FIGHTING
    this.fires = [];
    this.fireIntensity = 2.0;
    this.extinguishedFires = []; // Track extinguished fires for statistics

    // Give forest time to initialize, then generate fires - INCREASED TIMEOUT
    setTimeout(() => {
        console.log("Initializing fires after forest creation...");
        this.generateFires();
        // Connect helicopter to fire fighting system
        this.heli.setFiresArray(this.fires);
    }, 300);

    // Update fire intensity method - FIXED
    this.updateFireIntensity = () => {
        console.log(`Updating fire intensity to ${this.fireIntensity}`);
        // Don't regenerate fires, just update existing ones
        if (this.fires && this.fires.length > 0) {
            this.fires.forEach((fireObj, index) => {
                if (fireObj && fireObj.fire) {
                    fireObj.fire.setIntensity(fireObj.intensity * this.fireIntensity);
                    console.log(`Updated fire ${index} intensity to ${fireObj.intensity * this.fireIntensity}`);
                }
            });
        } else {
            // If no fires exist, generate them
            this.generateFires();
        }
    };

    this.views(); // Set elements to be displayed
    this.enableTextures(true); // Enable textures
    this.init_keys(); // keyboard listeners
  }

  // COMPLETELY REWRITTEN FIRE GENERATION METHOD WITH FIRE FIGHTING SUPPORT
  generateFires() {
    console.log("=== GENERATING FIRES ===");
    this.fires = []; // Clear existing fires
    
    // Debug: Check if forest exists
    if (!this.forest) {
        console.error("Forest not initialized!");
        return;
    }
    
    console.log("Forest object:", this.forest);
    console.log("Forest trees array:", this.forest.trees);
    console.log("Number of trees in forest:", this.forest.trees ? this.forest.trees.length : 'undefined');
    
    // Extract tree positions - simplified and more robust
    let treePositions = [];
    
    if (this.forest.trees && Array.isArray(this.forest.trees) && this.forest.trees.length > 0) {
        console.log("Extracting positions from forest.trees array");
        treePositions = this.forest.trees.map((treeObj, index) => {
            const pos = {
                x: treeObj.x || 0,
                z: treeObj.z || 0
            };
            if (index < 10) { // Log first 10 trees for debugging
                console.log(`Tree ${index}: x=${pos.x.toFixed(2)}, z=${pos.z.toFixed(2)}`);
            }
            return pos;
        });
        
        // Check for duplicate positions
        const uniquePositions = new Set();
        let duplicateCount = 0;
        treePositions.forEach(pos => {
            const key = `${pos.x.toFixed(1)},${pos.z.toFixed(1)}`;
            if (uniquePositions.has(key)) {
                duplicateCount++;
            } else {
                uniquePositions.add(key);
            }
        });
        
        console.log(`Unique tree positions: ${uniquePositions.size} out of ${treePositions.length}`);
        if (duplicateCount > 0) {
            console.warn(`Found ${duplicateCount} trees with duplicate positions!`);
        }
        
    } else {
        // Fallback: Generate positions based on forest parameters if trees array is empty
        console.warn("Forest.trees array is empty or invalid, generating fallback positions");
        const areaWidth = 40, areaDepth = 30;
        const numTrees = this.numTrees || 50;
        
        for (let i = 0; i < numTrees; i++) {
            treePositions.push({
                x: (Math.random() - 0.5) * areaWidth,
                z: (Math.random() - 0.5) * areaDepth
            });
        }
        console.log("Generated fallback tree positions:", treePositions.length);
    }
    
    console.log(`Total tree positions found: ${treePositions.length}`);
    
    if (treePositions.length === 0) {
        console.error("No trees found, cannot generate fires");
        return;
    }
    
    // Calculate number of fires based on intensity and tree count
    // Intensity 1.0 = ~20% of trees, Intensity 2.0 = ~40% of trees, etc.
    const baseFirePercentage = 0.20; // Base 20% of trees (increased from 15%)
    const intensityMultiplier = this.fireIntensity || 1.0;
    const firePercentage = Math.min(baseFirePercentage * intensityMultiplier, 0.8); // Max 80% of trees
    
    this.numFires = Math.max(3, Math.floor(treePositions.length * firePercentage)); // Minimum 3 fires
    
    console.log(`Fire intensity: ${intensityMultiplier}`);
    console.log(`Fire percentage: ${(firePercentage * 100).toFixed(1)}%`);
    console.log(`Number of fires to create: ${this.numFires} out of ${treePositions.length} trees`);
    
    // Randomly select trees for fires - ENSURE DIFFERENT POSITIONS
    const shuffledIndices = Array.from({length: treePositions.length}, (_, i) => i)
        .sort(() => Math.random() - 0.5)
        .slice(0, this.numFires);
    
    console.log("Selected tree indices for fires:", shuffledIndices);
    
    // Create fires at selected positions with enhanced spacing
    for (let i = 0; i < shuffledIndices.length; i++) {
        const treeIndex = shuffledIndices[i];
        const treePos = treePositions[treeIndex];
        
        // LARGER random offset from tree position to ensure separation
        const firePosition = {
            x: treePos.x + (Math.random() - 0.5) * 3.0, // Increased offset for better separation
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
                if (distance < 4.0) { // Minimum 4 units apart (increased from 3)
                    firePosition.x = treePos.x + (Math.random() - 0.5) * 5.0;
                    firePosition.z = treePos.z + (Math.random() - 0.5) * 5.0;
                    validPosition = false;
                    break;
                }
            }
            attempts++;
        }
        
        // Fire intensity variation
        const fireIntensityVariation = intensityMultiplier * (0.8 + Math.random() * 0.4); // 0.8-1.2x intensity
        const fireScale = 0.8 + Math.random() * 0.6; // 0.8-1.4 scale variation
        
        try {
            const fireObj = {
                fire: new MyFire(this, fireIntensityVariation),
                position: firePosition,
                scale: fireScale,
                intensity: fireIntensityVariation,
                treeIndex: treeIndex,
                id: i, // Add unique ID for debugging
                originalPosition: { ...firePosition } // Store original position for respawn
            };
            
            this.fires.push(fireObj);
            
            console.log(`Fire ${i + 1}/${this.numFires} created:`);
            console.log(`  - ID: ${fireObj.id}`);
            console.log(`  - Position: (${firePosition.x.toFixed(2)}, ${firePosition.z.toFixed(2)})`);
            console.log(`  - Tree Position: (${treePos.x.toFixed(2)}, ${treePos.z.toFixed(2)})`);
            console.log(`  - Intensity: ${fireIntensityVariation.toFixed(2)}`);
            console.log(`  - Scale: ${fireScale.toFixed(2)}`);
            console.log(`  - Tree index: ${treeIndex}`);
            
        } catch (error) {
            console.error(`Failed to create fire ${i + 1}:`, error);
        }
    }
    
    console.log(`=== SUCCESSFULLY CREATED ${this.fires.length} FIRES ===`);
    
    // Enhanced verification
    console.log("Final fires array positions:");
    this.fires.forEach((f, i) => {
        console.log(`  Fire ${i}: (${f.position.x.toFixed(2)}, ${f.position.z.toFixed(2)})`);
    });
    
    // Calculate distances between fires to verify separation
    for (let i = 0; i < this.fires.length; i++) {
        for (let j = i + 1; j < this.fires.length; j++) {
            const fire1 = this.fires[i];
            const fire2 = this.fires[j];
            const dx = fire1.position.x - fire2.position.x;
            const dz = fire1.position.z - fire2.position.z;
            const distance = Math.sqrt(dx * dx + dz * dz);
            
            if (distance < 2.0) {
                console.warn(`Fires ${i} and ${j} are close: ${distance.toFixed(2)} units apart`);
            }
        }
    }
  }

  // Enhanced fire management - remove extinguished fires
  updateFires(deltaTime) {
    if (!this.fires || this.fires.length === 0) return;

    // Update all fires
    for (let fireObj of this.fires) {
      if (fireObj && fireObj.fire) {
        fireObj.fire.setIntensity(fireObj.intensity * this.fireIntensity);
        fireObj.fire.update(deltaTime);
      }
    }

    // Remove completely extinguished fires
    const activeFires = [];
    const extinguishedCount = this.fires.length;
    
    for (let fireObj of this.fires) {
      if (fireObj && fireObj.fire) {
        if (fireObj.fire.canBeRemoved()) {
          // Fire is completely extinguished and can be removed
          console.log(`🔥❌ Removing extinguished fire ${fireObj.id}`);
          this.extinguishedFires.push({
            id: fireObj.id,
            position: fireObj.position,
            extinguishedTime: Date.now()
          });
        } else {
          // Fire is still active or in extinguishing animation
          activeFires.push(fireObj);
        }
      }
    }

    // Update fires array
    this.fires = activeFires;

    // Log fire fighting statistics
    const newExtinguishedCount = extinguishedCount - this.fires.length;
    if (newExtinguishedCount > 0) {
      console.log(`🚁💧 Fire Fighting Statistics:`);
      console.log(`  - Active fires: ${this.fires.length}`);
      console.log(`  - Total extinguished: ${this.extinguishedFires.length}`);
      console.log(`  - Just extinguished: ${newExtinguishedCount}`);
      
      // Check if all fires are extinguished
      if (this.fires.length === 0) {
        console.log("🎉🚁 ALL FIRES EXTINGUISHED! Mission Complete!");
      }
    }
  }

  // Method to respawn fires for testing (call from console: myScene.respawnFires())
  respawnFires() {
    console.log("🔥 Respawning all fires for testing...");
    this.extinguishedFires = [];
    this.generateFires();
    if (this.heli) {
      this.heli.setFiresArray(this.fires);
    }
  }

  // Get fire fighting statistics
  getFireFightingStats() {
    return {
      activeFires: this.fires.length,
      extinguishedFires: this.extinguishedFires.length,
      totalFires: this.fires.length + this.extinguishedFires.length,
      completionPercentage: this.extinguishedFires.length / (this.fires.length + this.extinguishedFires.length) * 100
    };
  }

  // Add method to manually regenerate fires for testing
  regenerateFiresManually() {
    console.log("Manually regenerating fires...");
    this.generateFires();
    if (this.heli) {
      this.heli.setFiresArray(this.fires);
    }
  }

  // Add this method to manually test fire positions
  // Call this from browser console: myScene.testFirePositions()
  testFirePositions() {
    console.log("=== FIRE POSITION TEST ===");
    if (!this.fires || this.fires.length === 0) {
        console.log("No fires found. Generating fires...");
        this.generateFires();
    }
    
    console.log(`Total fires: ${this.fires.length}`);
    this.fires.forEach((fire, i) => {
        console.log(`Fire ${i}: Position (${fire.position.x.toFixed(2)}, ${fire.position.z.toFixed(2)}), Scale: ${fire.scale.toFixed(2)}, Extinguished: ${fire.fire.isExtinguished}`);
    });
    
    // Calculate distances between fires
    for (let i = 0; i < this.fires.length; i++) {
        for (let j = i + 1; j < this.fires.length; j++) {
            const fire1 = this.fires[i];
            const fire2 = this.fires[j];
            const dx = fire1.position.x - fire2.position.x;
            const dz = fire1.position.z - fire2.position.z;
            const distance = Math.sqrt(dx * dx + dz * dz);
            
            if (distance < 1.0) {
                console.warn(`Fires ${i} and ${j} are very close: ${distance.toFixed(2)} units apart`);
            }
        }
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

  /**
   * Determine current helicopter state for helipad signaling
   */
  getHelicopterState() {
    if (!this.heli) return 'idle';
    
    if (this.heli.isTakingOff) return 'takingOff';
    if (this.heli.isLanding) return 'landing';
    return 'idle';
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

    // Update building with helicopter state for helipad signaling
    if (this.showBuilding && this.building) {
      const helicopterState = this.getHelicopterState();
      this.building.update(deltaTime, helicopterState);
    }

    // Enhanced fire animation with extinguishing system
    if (this.showFire) {
      this.updateFires(deltaTime);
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
      
      // Enhanced water dropping with fire detection
      if (this.activeKeys['KeyO']) this.heli.dropWater();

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
      this.translate(0, 0.1, 55); // Moved 70 left and 70 front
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

    // Fires (positioned at tree locations) - ENHANCED WITH FIRE FIGHTING
    if (this.showFire && this.fires && this.fires.length > 0) {
      // Debug every 60 frames (about once per second at 60fps)
      if (!this.fireDebugCounter) this.fireDebugCounter = 0;
      this.fireDebugCounter++;
      
      if (this.fireDebugCounter % 180 === 0) { // Every 3 seconds now
        const activeFires = this.fires.filter(f => f && f.fire && !f.fire.isExtinguished).length;
        const extinguishingFires = this.fires.filter(f => f && f.fire && f.fire.isExtinguished).length;
        console.log(`🔥 Fire Status: ${activeFires} active, ${extinguishingFires} extinguishing, ${this.extinguishedFires.length} extinguished`);
      }
      
      // Store current OpenGL state
      const currentBlendEnabled = this.gl.isEnabled(this.gl.BLEND);
      const currentDepthMask = this.gl.getParameter(this.gl.DEPTH_WRITEMASK);
      
      // Store the current matrix state
      this.pushMatrix();
      
      // Apply the same base transformations as the forest
      this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);
      this.translate(-10, -0.5, -20);
      
      for (let i = 0; i < this.fires.length; i++) {
        const fireObj = this.fires[i];
        if (fireObj && fireObj.fire) {
          // Individual matrix for each fire
          this.pushMatrix();
          
          // Position the fire
          this.translate(fireObj.position.x, 0, fireObj.position.z);
          
          // Apply fire-specific scaling
          this.scale(fireObj.scale, fireObj.scale, fireObj.scale);
          
          // Optional: Add slight rotation for variety
          this.rotate(fireObj.id * 0.3, 0, 1, 0);
          
          // Display the fire (includes extinguishing animations)
          fireObj.fire.display();
          
          this.popMatrix();
        }
      }
      
      this.popMatrix();
      
    } else {
      if (this.showFire) {
        // Only log this occasionally to avoid spam
        if (!this.noFiresLogCounter) this.noFiresLogCounter = 0;
        this.noFiresLogCounter++;
        
        if (this.noFiresLogCounter % 240 === 0) { // Every 4 seconds
          if (!this.fires || this.fires.length === 0) {
            if (this.extinguishedFires.length > 0) {
              console.log(`🎉 All ${this.extinguishedFires.length} fires have been extinguished! Mission accomplished!`);
            } else {
              console.log("🔥 No fires to display - attempting to regenerate...");
              this.generateFires();
              if (this.heli) {
                this.heli.setFiresArray(this.fires);
              }
            }
          }
        }
      }
    }
  }
}
