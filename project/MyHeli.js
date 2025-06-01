import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
import { MyCylinder } from './MyCylinder.js';
import { MyWaterDrop } from './MyWaterDrop.js';
import { MyCube } from './MyCube.js';
import { CGFtexture } from '../lib/CGF.js';

/**
 * MyHeli - Represents a realistic helicopter with fire fighting capabilities
 * Features:
 * - Realistic flight physics with acceleration, rotation, and momentum
 * - Dynamic rotor animation based on operational state
 * - Water bucket system with deployment/retraction animation
 * - Automatic navigation between helipad and lake
 * - Fire detection and water dropping system
 * - Landing/takeoff sequences with proper altitude management
 * - Visual tilting effects during flight maneuvers
 * - UPDATED: Separate landing states for helipad vs lake operations
 */
export class MyHeli extends CGFobject {
  constructor(scene, initialPosition) {
    super(scene);
    this.scene = scene;
    this.speedFactor = 1.0;

    // Main helicopter components
    this.body = new MySphere(scene, 20, 10);
    this.cockpit = new MySphere(scene, 20, 10);
    this.tailBoom = new MyCylinder(scene, 10, 4);
    this.tailFin = new MyCube(scene);
    
    // Rotor components
    this.mainRotor = new MyCylinder(scene, 10, 4);
    this.mainRotorBlade = new MyCube(scene);
    this.tailRotorHub = new MyCylinder(scene, 6, 2);
    this.tailRotorBlade = new MyCube(scene);

    // Landing gear
    this.skid = new MyCylinder(scene, 10, 2);
    this.skidSupport = new MyCylinder(scene, 10, 2);
    
    // Water bucket and rope system
    this.rope = new MyCylinder(scene, 6, 2);
    this.bucket = new MyCylinder(scene, 10, 4);

    // Position and movement state
    this.initPosition = [initialPosition.x, initialPosition.y, initialPosition.z];
    this.position = [initialPosition.x, initialPosition.y, initialPosition.z];
    this.altitude = initialPosition.y;
    this.cruiseAltitude = initialPosition.y + 15;
    this.targetAltitude = 0;
    this.velocity = [0, 0, 0]; // [vx, vy, vz] world velocity
    this.angle = 0; // Rotation angle (y-axis, in radians)
    this.speed = 0; // Current forward/backward speed
    
    // Flight dynamics parameters
    this.maxSpeed = 0.2;
    this.acceleration = 0.003;
    this.rotationSpeed = 0.02;
    this.tiltAngle = 0; // Current pitch angle
    this.maxTilt = Math.PI/12; // Maximum tilt (15 degrees)
    this.targetTiltAngle = 0;
    this.tiltSpeed = 0.05;
    
    // UPDATED: Enhanced operational states with separate landing types
    this.isLanding = false;           // Generic landing state (kept for compatibility)
    this.isLandingAtHelipad = false;  // NEW: Specific helipad landing
    this.isLandingAtLake = false;     // NEW: Specific lake landing
    this.isTakingOff = false;
    this.isonHelipad = true;
    this.isOnLake = false;
    
    // Rotor animation system
    this.rotorSpeed = 0; // Current rotor speed (normalized 0-1)
    this.targetRotorSpeed = 0;
    this.maxRotorSpeed = 10; // Maximum rotation speed (radians per frame)
    this.rotorAcceleration = 0.02;
    this.mainRotorAngle = 0;
    this.tailRotorAngle = 0;
    
    // Flight characteristics
    this.takeoffSpeed = 0.2;
    this.hoverAmplitude = 0.1;
    this.hoverSpeed = 0.5;

    // Water bucket deployment system
    this.bucketDeployed = false;
    this.bucketHeight = 0; // Animation progress (0-1)
    this.bucketFull = false;
    this.isOverLake = false;
    this.isFillingBucket = false;
    this.fillStartTime = 0;
    this.fillDuration = 3000; // 3 seconds to fill bucket
    
    // Lake configuration for water collection
    this.lakePosition = { x: 0, y: 0.1, z: 55 };
    this.lakeRadius = 25;
    this.lakeHoverHeight = 2;
    
    // Water dropping system
    this.waterDrops = [];
    this.isDripping = false;
    this.dripInterval = null;
    this.dripDuration = 5000; // 5 seconds of water dropping

    // Fire fighting system
    this.fireDetectionRadius = 8; // Radius for detecting fires below
    this.firesArray = null; // Reference to scene's fires array
    this.isOverFire = false;
    this.fireBelow = null;

    // Initialize visual components
    this.initTextures();
    this.initMaterials();
  }

  /**
   * Set reference to the scene's fires array for fire fighting operations
   * @param {Array} firesArray - Array of fire objects from the scene
   */
  setFiresArray(firesArray) {
    this.firesArray = firesArray;
  }

  /**
   * Check if helicopter is positioned over any active fires
   * Updates isOverFire and fireBelow properties
   */
  checkFireProximity() {
    if (!this.firesArray || this.firesArray.length === 0) {
      this.isOverFire = false;
      this.fireBelow = null;
      return;
    }

    this.isOverFire = false;
    this.fireBelow = null;

    // Apply same transformations as scene to get world coordinates
    const scaleFactor = 3.0; // Match scene scale factor
    const forestTranslation = { x: -10, z: -20 }; // Match scene forest translation

    for (let fireObj of this.firesArray) {
      if (!fireObj || !fireObj.fire || fireObj.fire.isExtinguished) continue;

      // Convert fire position to world coordinates
      const worldFireX = (fireObj.position.x + forestTranslation.x) * scaleFactor;
      const worldFireZ = (fireObj.position.z + forestTranslation.z) * scaleFactor;

      // Calculate 2D distance from helicopter to fire
      const dx = this.position[0] - worldFireX;
      const dz = this.position[2] - worldFireZ;
      const distance = Math.sqrt(dx * dx + dz * dz);

      // Check if within detection radius and at appropriate altitude
      if (distance <= this.fireDetectionRadius && this.altitude > 15 && this.altitude < 40) {
        this.isOverFire = true;
        this.fireBelow = fireObj;
        break;
      }
    }
  }

  /**
   * Drop water from the bucket if available
   * Creates enhanced water drops for fire fighting
   */
  dropWater() {
    if (!this.bucketFull) {
      return;
    }

    // Check fire proximity for targeted water dropping
    this.checkFireProximity();

    // Start water dropping sequence
    this.isDripping = true;
    
    // Create initial burst of water drops with enhanced coverage for fires
    const numDrops = this.isOverFire ? 20 : 10;
    const spreadRadius = this.isOverFire ? 4 : 2;
    
    for (let i = 0; i < numDrops; i++) {
      const offsetX = (Math.random() - 0.5) * spreadRadius;
      const offsetZ = (Math.random() - 0.5) * spreadRadius;
      
      const drop = new MyWaterDrop(
        this.scene,
        this.position[0] + offsetX,
        this.position[1] - 2 - (1 - this.bucketHeight) * 5,
        this.position[2] + offsetZ,
        this.firesArray,
        3.0 // Scene scale factor
      );
      
      this.waterDrops.push(drop);
    }
    
    // Setup continuous dripping with enhanced frequency for fire fighting
    if (this.dripInterval) clearInterval(this.dripInterval);
    
    const dripFrequency = this.isOverFire ? 100 : 200;
    this.dripInterval = setInterval(() => {
      this.createFireFightingDrip();
    }, dripFrequency);
    
    // Stop dripping after duration
    setTimeout(() => {
      this.isDripping = false;
      this.bucketFull = false;
      if (this.dripInterval) {
        clearInterval(this.dripInterval);
        this.dripInterval = null;
      }
    }, this.dripDuration);
  }

  /**
   * Create water drops optimized for fire fighting effectiveness
   */
  createFireFightingDrip() {
    if (!this.bucketFull) return;
    
    const numDrops = this.isOverFire ? 4 : 2;
    const spreadRadius = this.isOverFire ? 3 : 1.5;
    
    for (let i = 0; i < numDrops; i++) {
      const offsetX = (Math.random() - 0.5) * spreadRadius;
      const offsetZ = (Math.random() - 0.5) * spreadRadius;
      
      const drop = new MyWaterDrop(
        this.scene,
        this.position[0] + offsetX,
        this.position[1] - 2 - (1 - this.bucketHeight) * 5,
        this.position[2] + offsetZ,
        this.firesArray,
        3.0
      );
      
      this.waterDrops.push(drop);
    }
  }

  /**
   * Main update method - handles all helicopter systems and physics
   * @param {number} elapsedTime - Time elapsed since last update
   */
  update(elapsedTime) {
    const deltaTime = elapsedTime / 1000;

    // Continuously check for fires below helicopter
    this.checkFireProximity();

    // UPDATED: Enhanced rotor speed logic with lake-specific behavior
    if (this.isTakingOff || (!this.isonHelipad && !this.isOnLake)) {
        this.targetRotorSpeed = 1; // Full speed when airborne
    } else if (this.isLandingAtHelipad) {
        this.targetRotorSpeed = 0.3; // Reduced speed during helipad landing
    } else if (this.isLandingAtLake || this.isOnLake) {
        // NEW: Keep rotors spinning at lake for water operations
        this.targetRotorSpeed = this.isFillingBucket ? 0.4 : 0.3;
    } else if (this.isonHelipad) {
        this.targetRotorSpeed = this.isFillingBucket ? 0.3 : 0; // Idle or off at helipad
    } else {
        this.targetRotorSpeed = 1;
    }

    // UPDATED: Handle automatic navigation with specific landing types
    if ((this.isLandingAtHelipad || this.isLandingAtLake) && this.targetPosition) {
      const distanceToTarget = Math.sqrt(
        Math.pow(this.position[0] - this.targetPosition[0], 2) +
        Math.pow(this.position[2] - this.targetPosition[2], 2)
      );

      // Navigate to target if far away
      if (distanceToTarget > 1.0) {
        const directionX = this.targetPosition[0] - this.position[0];
        const directionZ = this.targetPosition[2] - this.position[2];
        
        const targetAngle = Math.atan2(directionX, directionZ);
        let angleDiff = targetAngle - this.angle;
        angleDiff = ((angleDiff + Math.PI) % (2 * Math.PI)) - Math.PI;
        
        // Turn towards target
        if (Math.abs(angleDiff) > 0.1) {
          this.angle += Math.sign(angleDiff) * Math.min(this.rotationSpeed * 2 * deltaTime * 60, Math.abs(angleDiff));
        }
        
        // Move forward if facing target
        if (Math.abs(angleDiff) < Math.PI/4) {
          const speed = 0.1 * this.speedFactor;
          this.velocity[0] = Math.sin(this.angle) * speed;
          this.velocity[2] = Math.cos(this.angle) * speed;
        }
      } else {
        // Close enough to target, stop horizontal movement
        this.velocity[0] = 0;
        this.velocity[2] = 0;
      }
    }

    // Smoothly interpolate rotor speed for realistic acceleration
    this.rotorSpeed += (this.targetRotorSpeed - this.rotorSpeed) * 
                      this.rotorAcceleration * deltaTime * 60;
    
    // Update rotor rotation angles
    this.mainRotorAngle += this.rotorSpeed * this.maxRotorSpeed * deltaTime * 60;
    this.tailRotorAngle += this.rotorSpeed * this.maxRotorSpeed * 2 * deltaTime * 60;
    
    this.mainRotorAngle %= Math.PI * 2;
    this.tailRotorAngle %= Math.PI * 2;

    // Update helicopter position
    this.position[1] = this.altitude;
    this.position[0] += this.velocity[0] * deltaTime * 60;
    this.position[2] += this.velocity[2] * deltaTime * 60;

    // Check proximity to lake for water collection
    this.checkIfOverLake();

    // UPDATED: Handle takeoff and landing altitude changes with specific states
    if (this.isTakingOff || this.isLandingAtHelipad || this.isLandingAtLake) {
      if (this.isTakingOff) {
        const altitudeChange = (this.targetAltitude - this.altitude) * 0.8 * deltaTime;
        this.altitude += altitudeChange;
        
        // Deploy bucket after gaining altitude
        if (this.altitude > this.initPosition[1] + 3) {
          this.bucketDeployed = true;
        }
      }

      if (this.isLandingAtHelipad) {
        const altitudeChange = (this.targetAltitude - this.altitude) * 0.8 * deltaTime;
        this.altitude += altitudeChange;
        
        // Retract bucket during helipad approach
        const landingHeight = this.targetAltitude + 2;
        if (this.altitude > landingHeight) {
          this.bucketDeployed = true;
        } else {
          // Start retracting bucket during final approach to helipad
          this.bucketDeployed = false;
        }
      }

      if (this.isLandingAtLake) {
        const altitudeChange = (this.targetAltitude - this.altitude) * 0.8 * deltaTime;
        this.altitude += altitudeChange;
        
        // Keep bucket deployed for lake operations
        this.bucketDeployed = true;
      }

      // UPDATED: Check if target altitude reached with specific state handling
      if (Math.abs(this.altitude - this.targetAltitude) < 0.1) {
        this.altitude = this.targetAltitude;
        
        // Clear all landing states
        this.isTakingOff = false;
        this.isLanding = false;
        this.isLandingAtHelipad = false;
        this.isLandingAtLake = false;

        // Determine final landing state based on position
        const isAtHelipadPosition = Math.abs(this.altitude - this.initPosition[1]) < 0.1 && 
                                   !this.isOverLake;
        const isAtLakePosition = Math.abs(this.altitude - (this.lakePosition.y + this.lakeHoverHeight)) < 0.1 && 
                                this.isOverLake;

        this.isonHelipad = isAtHelipadPosition;
        this.isOnLake = isAtLakePosition;

        if (this.isonHelipad) {
          // Landing on helipad - reset to idle state
          this.tiltAngle = 0;
          this.velocity = [0, 0, 0];
          this.targetRotorSpeed = 0; // Stop rotors at helipad
          this.bucketDeployed = false;
          this.bucketFull = false;
        }

        if (this.isOnLake) {
          // Landing on lake - prepare for water collection
          this.tiltAngle = 0;
          this.velocity = [0, 0, 0];
          this.targetRotorSpeed = 0.3; // Keep rotors spinning at lake
          this.bucketDeployed = true;
          
          // Start water collection process
          if (!this.bucketFull && !this.isFillingBucket) {
            this.isFillingBucket = true;
            this.fillStartTime = Date.now();
          }
        }
      }
    }

    // Handle water collection process
    if (this.isFillingBucket && this.isOnLake) {
      const fillElapsed = Date.now() - this.fillStartTime;
      if (fillElapsed >= this.fillDuration) {
        this.bucketFull = true;
        this.isFillingBucket = false;
      }
    }

    // Animate bucket deployment/retraction
    const bucketSpeed = 2.0 * deltaTime;
    if (this.bucketDeployed) {
      this.bucketHeight = Math.min(this.bucketHeight + bucketSpeed, 1);
    } else {
      this.bucketHeight = Math.max(this.bucketHeight - bucketSpeed, 0);
    }
    
    // Calculate dynamic tilt for realistic flight dynamics
    if (!this.isLandingAtHelipad && !this.isLandingAtLake && !this.isonHelipad && !this.isOnLake) {
      const forwardSpeed = this.velocity[0] * Math.sin(this.angle) + this.velocity[2] * Math.cos(this.angle);
      
      // Calculate target tilt based on movement speed and direction
      if (forwardSpeed > 0.01) {
        // Forward movement - tilt forward proportionally
        const speedRatio = Math.min(forwardSpeed / (this.maxSpeed * this.speedFactor), 1);
        this.targetTiltAngle = this.maxTilt * speedRatio;
      } else if (forwardSpeed < -0.01) {
        // Backward movement - tilt backward (reduced)
        const speedRatio = Math.min(Math.abs(forwardSpeed) / (this.maxSpeed * this.speedFactor), 1);
        this.targetTiltAngle = -this.maxTilt * speedRatio * 0.5;
      } else {
        // No significant movement - return to level
        this.targetTiltAngle = 0;
      }
      
      // Smoothly interpolate to target tilt
      const tiltDifference = this.targetTiltAngle - this.tiltAngle;
      this.tiltAngle += tiltDifference * this.tiltSpeed * deltaTime * 60;
      
    } else {
      // When landing or stationary - return to level quickly
      this.targetTiltAngle = 0;
      const tiltDifference = this.targetTiltAngle - this.tiltAngle;
      this.tiltAngle += tiltDifference * this.tiltSpeed * 2 * deltaTime * 60;
    }

    // Handle movement input during flight
    if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
        if (this.scene.activeKeys['KeyW']) {
            const accel = this.acceleration * deltaTime * 60;
            this.velocity[0] += Math.sin(this.angle) * accel;
            this.velocity[2] += Math.cos(this.angle) * accel;
        }

        if (this.scene.activeKeys['KeyS']) {
            const decel = this.acceleration * deltaTime * 60;
            this.velocity[0] -= Math.sin(this.angle) * decel * 0.5;
            this.velocity[2] -= Math.cos(this.angle) * decel * 0.5;
        }
    }
    
    // Update position for airborne helicopter
    if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
      this.position[0] += this.velocity[0] * deltaTime * 60;
      this.position[2] += this.velocity[2] * deltaTime * 60;
    }
    
    // Apply natural deceleration when no input
    if (!this.scene.activeKeys['KeyW'] && !this.scene.activeKeys['KeyS']) {
      this.velocity[0] *= 0.98;
      this.velocity[2] *= 0.98;
    }
    
    // Occasional water drips when bucket is full
    if (this.bucketFull && !this.isDripping && Math.random() < 0.01) {
        this.createDrip();
    }

    // Update all active water drops
    for (let i = this.waterDrops.length - 1; i >= 0; i--) {
        this.waterDrops[i].update(deltaTime * 1000);
        if (!this.waterDrops[i].isActive()) {
            this.waterDrops.splice(i, 1);
        }
    }
  }

  /**
   * Create basic water drips (for continuous leaking effect)
   */
  createDrip() {
    if (!this.bucketFull) return;
    
    const numDrops = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < numDrops; i++) {
        const offsetX = (Math.random() - 0.5) * 0.8;
        const offsetZ = (Math.random() - 0.5) * 0.8;
        
        const drop = new MyWaterDrop(
            this.scene,
            this.position[0] + offsetX,
            this.position[1] - 2 - (1 - this.bucketHeight) * 5,
            this.position[2] + offsetZ,
            this.firesArray,
            3.0
        );
        
        this.waterDrops.push(drop);
    }
  }

  // Movement control methods
  turn(v) {
      if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
          this.angle += v;
          const speed = Math.sqrt(this.velocity[0]**2 + this.velocity[2]**2);
          if (speed > 0) {
              this.velocity[0] = Math.sin(this.angle) * speed;
              this.velocity[2] = Math.cos(this.angle) * speed;
          }
      }
  }

  accelerate(v) {
      if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
          const speed = Math.sqrt(this.velocity[0]**2 + this.velocity[2]**2);
          const accelerationAmount = v * this.speedFactor;
          const newSpeed = Math.max(0, speed + accelerationAmount);
          
          if (speed > 0) {
              const ratio = newSpeed / speed;
              this.velocity[0] *= ratio;
              this.velocity[2] *= ratio;
          } else {
              this.velocity[0] = Math.sin(this.angle) * newSpeed;
              this.velocity[2] = Math.cos(this.angle) * newSpeed;
          }
          
          const effectiveMaxSpeed = this.maxSpeed * this.speedFactor;
          if (newSpeed > effectiveMaxSpeed) {
              const ratio = effectiveMaxSpeed / newSpeed;
              this.velocity[0] *= ratio;
              this.velocity[2] *= ratio;
          }
      }
  }

  moveForward() {
      if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
          this.accelerate(this.acceleration * 0.2 * this.speedFactor);
      }
  }

  moveBackward() {
      if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
          this.accelerate(-this.acceleration * 0.5 * this.speedFactor);
      }
  }

  turnLeft() {
      if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
          this.turn(2*this.rotationSpeed * this.speedFactor);
      }
  }

  turnRight() {
      if (!this.isonHelipad && !this.isOnLake && !this.isTakingOff) {
          this.turn(-2*this.rotationSpeed * this.speedFactor);
      }
  }

  /**
   * Initiate takeoff sequence from current position
   */
  takeOff() {
      if (this.isonHelipad) {
          // Taking off from helipad
          this.tiltAngle = 0;
          this.isTakingOff = true;
          this.isonHelipad = false;
          this.targetAltitude = this.cruiseAltitude;
          this.bucketDeployed = false;
          this.speed = 0;
          this.targetTiltAngle = 0;
      }
      else if (this.isOnLake && this.bucketFull) {
          // Taking off from lake with water
          this.tiltAngle = 0;
          this.isTakingOff = true;
          this.isOnLake = false;
          this.isFillingBucket = false;
          this.targetAltitude = this.cruiseAltitude;
          this.bucketDeployed = true;
          this.speed = 0;
          this.targetTiltAngle = 0;
      }
  }

  /**
   * UPDATED: Enhanced land method with destination-specific logic
   */
  land() {
    // Determine closest destination
    const distanceToHelipad = Math.sqrt(
      Math.pow(this.position[0] - this.initPosition[0], 2) +
      Math.pow(this.position[2] - this.initPosition[2], 2)
    );
    
    const distanceToLake = Math.sqrt(
      Math.pow(this.position[0] - this.lakePosition.x, 2) +
      Math.pow(this.position[2] - this.lakePosition.z, 2)
    );

    // Land at closest destination based on current needs and position
    if (!this.bucketFull && this.isOverLake && !this.isonHelipad && !this.isOnLake) {
      // Need water and over lake - land at lake
      this.flyToFillBucket();
    } else if (!this.bucketFull && distanceToLake < distanceToHelipad && distanceToLake < 30) {
      // Need water and closer to lake - go to lake
      this.flyToFillBucket();
    } else if (!this.isonHelipad && !this.isOnLake) {
      // Default case - return to helipad
      this.flyToHelipad();
    }
  }

  /**
   * UPDATED: Navigate to lake for water collection with specific state
   */
  flyToFillBucket() {
    if (!this.isonHelipad && !this.isLandingAtLake && !this.bucketFull) {
      this.isLanding = true;           // Keep for compatibility
      this.isLandingAtLake = true;     // NEW: Specific lake landing state
      this.isLandingAtHelipad = false; // Ensure helipad state is false
      
      this.targetAltitude = this.lakePosition.y + this.lakeHoverHeight;
      this.targetPosition = [this.lakePosition.x, this.lakePosition.y, this.lakePosition.z];
      this.speed *= 0.5;
      this.bucketDeployed = true;
    }
  }

  /**
   * UPDATED: Navigate back to helipad with specific state
   */
  flyToHelipad() {
    if (!this.isonHelipad && !this.isLandingAtHelipad && !this.bucketFull) {
      this.isLanding = true;             // Keep for compatibility
      this.isLandingAtHelipad = true;    // NEW: Specific helipad landing state
      this.isLandingAtLake = false;      // Ensure lake state is false
      
      this.targetAltitude = this.initPosition[1];
      this.targetPosition = [...this.initPosition];
      this.speed *= 0.5;
      this.targetRotorSpeed = 0.3;
    }
  }

  /**
   * Reset helicopter to initial position and state
   */
  resetPosition() {
      this.position = [...this.initPosition];
      this.altitude = this.initPosition[1];
      this.velocity = [0, 0, 0];
      this.angle = 0;
      this.speed = 0;
      this.tiltAngle = 0;
      
      // Reset all operational states
      this.isonHelipad = true;
      this.isOnLake = false;
      this.isLanding = false;
      this.isLandingAtHelipad = false;
      this.isLandingAtLake = false;
      this.isTakingOff = false;
      this.isFillingBucket = false;
      
      // Reset bucket system
      this.bucketDeployed = false;
      this.bucketHeight = 0;
      this.bucketFull = false;
      
      // Reset fire fighting state
      this.isOverFire = false;
      this.fireBelow = null;
      
      // Stop rotors
      this.rotorSpeed = 0;
      this.targetRotorSpeed = 0;
  }

  /**
   * Check if helicopter is over the lake area
   * @returns {boolean} True if over lake
   */
  checkIfOverLake() {
    const distanceToLake = Math.sqrt(
      Math.pow(this.position[0] - this.lakePosition.x, 2) +
      Math.pow(this.position[2] - this.lakePosition.z, 2)
    );
    this.isOverLake = distanceToLake <= this.lakeRadius;
    return this.isOverLake;
  }

  /**
   * NEW: Check if helicopter is currently at or near helipad
   * @returns {boolean} True if at helipad position
   */
  checkAtHelipad() {
    const distance = Math.sqrt(
      Math.pow(this.position[0] - this.initPosition[0], 2) +
      Math.pow(this.position[2] - this.initPosition[2], 2)
    );
    return distance <= 5; // Within 5 units of helipad
  }

  /**
   * Check if helicopter is at helipad position
   * @returns {boolean} True if at helipad
   */
  checkAtHelipadOld() {
    const distance = Math.sqrt(
      Math.pow(this.position[0] - this.initPosition[0], 2) +
      Math.pow(this.position[2] - this.initPosition[2], 2)
    );
    return distance <= 3;
  }

  /**
   * NEW: Get specific helicopter operational state for building systems
   * @returns {string} Specific state for building helipad signaling
   */
  getHelipadOperationalState() {
    if (this.isTakingOff && this.checkAtHelipad()) return 'takingOff';
    if (this.isLandingAtHelipad) return 'landing';
    return 'idle';
  }

  /**
   * Get comprehensive helicopter status for external systems
   * @returns {object} Status object with current helicopter state
   */
  getStatus() {
    return {
      position: this.position,
      isOnHelipad: this.isonHelipad,
      isOnLake: this.isOnLake,
      isOverLake: this.isOverLake,
      isOverFire: this.isOverFire,
      fireBelow: this.fireBelow,
      bucketDeployed: this.bucketDeployed,
      bucketFull: this.bucketFull,
      isFillingBucket: this.isFillingBucket,
      
      // NEW: Specific operational states
      isLandingAtHelipad: this.isLandingAtHelipad,
      isLandingAtLake: this.isLandingAtLake,
      helipadOperationalState: this.getHelipadOperationalState()
    };
  }

  /**
   * Initialize textures for helicopter components
   */
  initTextures() {
    this.bodyTexture = new CGFtexture(this.scene, 'images/heli_body.png');
    this.bodyDoorTexture = new CGFtexture(this.scene, 'images/heli_body2.png');
    this.bodyTexture3 = new CGFtexture(this.scene, 'images/heli_body3.png');
    this.metalTexture = new CGFtexture(this.scene, 'images/metal_plate.png');
    this.glassTexture = new CGFtexture(this.scene, 'images/heli_glass.png');
    this.rotorTexture = new CGFtexture(this.scene, 'images/carbon_fiber.png');
  }

  /**
   * Initialize materials for different helicopter components
   */
  initMaterials() {
    // Door material
    this.heliMatDoor = new CGFappearance(this.scene);
    this.heliMatDoor.setTexture(this.bodyDoorTexture);
    this.heliMatDoor.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMatDoor.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMatDoor.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMatDoor.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMatDoor.setShininess(30);

    // Main body material
    this.heliMat = new CGFappearance(this.scene);
    this.heliMat.setTexture(this.bodyTexture);
    this.heliMat.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat.setShininess(30);

    // Secondary body material
    this.heliMat3 = new CGFappearance(this.scene);
    this.heliMat3.setTexture(this.bodyTexture3);
    this.heliMat3.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat3.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat3.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat3.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat3.setShininess(30);

    // Cockpit glass material
    this.glassMat = new CGFappearance(this.scene);
    this.glassMat.setTexture(this.glassTexture);
    this.glassMat.setTextureWrap('REPEAT', 'REPEAT');
    this.glassMat.setAmbient(0.4, 0.4, 0.6, 0.5);  
    this.glassMat.setDiffuse(0.5, 0.5, 0.8, 0.5);  
    this.glassMat.setSpecular(1.0, 1.0, 1.0, 0.5); 
    this.glassMat.setShininess(150);

    // Metal components material
    this.metalMat = new CGFappearance(this.scene);
    this.metalMat.setTexture(this.metalTexture);
    this.metalMat.setTextureWrap('REPEAT', 'REPEAT');
    this.metalMat.setAmbient(0.3, 0.3, 0.3, 1);
    this.metalMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.metalMat.setSpecular(0.9, 0.9, 0.9, 1);
    this.metalMat.setShininess(100);

    // Rotor blades material
    this.rotorMat = new CGFappearance(this.scene);
    this.rotorMat.setTexture(this.rotorTexture);
    this.rotorMat.setTextureWrap('REPEAT', 'REPEAT');
    this.rotorMat.setAmbient(0.2, 0.2, 0.2, 1);
    this.rotorMat.setDiffuse(0.5, 0.5, 0.5, 1);
    this.rotorMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.rotorMat.setShininess(10);
  }

  /**
   * Render the complete helicopter with all components
   */
  display() {
    const s = this.scene;
    
    // Apply main helicopter transformations
    s.pushMatrix();
      s.translate(
        this.position[0], 
        this.position[1]-18.9, 
        this.position[2]
      );
      s.rotate(this.angle, 0, 1, 0);
      s.rotate(this.tiltAngle, 1, 0, 0);

    // Main fuselage body
    s.pushMatrix();
      s.translate(0, 20.2, 0);
      s.scale(1.4, 1, 4);
      this.heliMat3.apply();
      this.body.display();
    s.popMatrix();

    // Secondary body section with doors
    s.pushMatrix();
      s.translate(0, 20.5, -0.4);
      s.scale(1.4, 1.3, 3.8);
      this.heliMatDoor.apply();
      this.body.display();
    s.popMatrix();

    // Cockpit (transparent glass)
    s.pushMatrix();
      s.translate(0, 20.5, 2);
      s.scale(1, 1, 1.9);
      this.glassMat.apply();
      this.cockpit.display();
    s.popMatrix();

    // Tail boom
    s.pushMatrix();
      s.translate(0, 20.5,-10);
      s.scale(0.3, 0.3, 9);
      this.heliMat.apply();
      this.tailBoom.display();
    s.popMatrix();

    // Main rotor hub
    s.pushMatrix();
      s.translate(0, 21.5, -0.1);
      s.scale(0.3, 1.1, 0.3);
      this.rotorMat.apply();
      this.mainRotor.display();
    s.popMatrix();

    // Main rotor blades (4 blades with rotation)
    for (let i = 0; i < 4; i++) {
      s.pushMatrix();
        s.translate(0, 22.6, 0);
        s.rotate(this.mainRotorAngle + (i * Math.PI/2), 0, 1, 0);
        s.translate(3, 0, 0);
        s.scale(6, 0.05, 0.3);
        this.metalMat.apply();
        this.mainRotorBlade.display();
      s.popMatrix();
    }

    // Tail fin
    s.pushMatrix();
      s.translate(0, 20.8, -9.9);  
      s.rotate(Math.PI/2, 1, 0, 0); 
      s.scale(0.2, 1, 2.1);       
      this.heliMat.apply();
      this.tailFin.display();
    s.popMatrix();

    // Tail rotor hub
    s.pushMatrix();
      s.translate(0.4, 21.4, -10.2); 
      s.rotate(Math.PI/2, 0, 0, 1); 
      s.scale(0.2, 0.5, 0.2);
      this.rotorMat.apply();
      this.tailRotorHub.display();
    s.popMatrix();

    // Tail rotor blades (2 blades with rotation)
    for (let i = 0; i < 2; i++) {
      s.pushMatrix();
        s.translate(0.6, 21.4, -10.2); 
        s.rotate(this.tailRotorAngle + (i * Math.PI), 1, 0, 0);
        s.translate(0, 0, 0.5); 
        s.scale(0.05, 0.3, 1.5); 
        this.metalMat.apply();
        this.tailRotorBlade.display();
      s.popMatrix();
    }

    // Landing skids (main skid rails)
    s.pushMatrix();
      s.translate(0.8, 18.9, -0.4);
      s.rotate(Math.PI/2, 1, 0, 0);
      s.scale(0.08, 3.5, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(-0.8, 18.9, -0.4);
      s.rotate(Math.PI/2, 1, 0, 0);
      s.scale(0.08, 3.5, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();
    
    // Landing skid supports (right side)
    s.pushMatrix();
      s.translate(-0.6, 19, 1.2);
      s.rotate(Math.PI, 1, Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(-0.6, 19, -1);
      s.rotate(Math.PI, 1, Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    // Landing skid supports (left side)
    s.pushMatrix();
      s.translate(0.5, 19, 1.2);
      s.rotate(Math.PI, 1, -Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(0.5, 19, -1);
      s.rotate(Math.PI, 1, -Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    // Water bucket and rope system (only when deployed)
    if (this.bucketHeight > 0) {
      // Water bucket
      s.pushMatrix();
        s.translate(0, 18 - (1 - this.bucketHeight) * 5, 0);
        s.rotate(Math.PI/2, 1, 0, 0);
        this.heliMat.apply();
        this.bucket.display();
      s.popMatrix();

      // Suspension rope
      s.pushMatrix();
        s.translate(0, 18.5 - (1 - this.bucketHeight) * 2.5, 0);
        s.scale(0.05, this.bucketHeight * 2, 0.05);
        this.metalMat.apply();
        this.rope.display();
      s.popMatrix();
    }

    s.popMatrix();  
    
    // Render all active water drops
    for (let drop of this.waterDrops) {
        drop.display();
    }
  }
}