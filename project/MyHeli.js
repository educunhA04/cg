import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
import { MyCylinder } from './MyCylinder.js';
import { MyWaterDrop } from './MyWaterDrop.js';
import { MyCube } from './MyCube.js';
import { CGFtexture } from '../lib/CGF.js';

export class MyHeli extends CGFobject {
  constructor(scene,  initialPosition) {
    super(scene);
    this.scene = scene;
    this.speedFactor = 1.0; 

    // Main components
    this.body = new MySphere(scene, 20, 10);
    this.cockpit = new MySphere(scene, 20, 10);
    this.tailBoom = new MyCylinder(scene, 10, 4);
    this.tailFin = new MyCube(scene);
    
    // Rotors
    this.mainRotor = new MyCylinder(scene, 10, 4);
    this.mainRotorBlade = new MyCube(scene);

    // Tail rotor components 
    this.tailRotorHub = new MyCylinder(scene, 6, 2);
    this.tailRotorBlade = new MyCube(scene);

    // Landing gear
    this.skid = new MyCylinder(scene, 10, 2);
    this.skidSupport = new MyCylinder(scene, 10, 2);
    
    // Optional accessories
    this.rope = new MyCylinder(scene, 6, 2);
    this.bucket = new MyCylinder(scene, 10, 4);

    // Animation parameters
    this.initPosition = [initialPosition.x, initialPosition.y, initialPosition.z];
    this.position = [initialPosition.x, initialPosition.y, initialPosition.z];
    this.altitude = initialPosition.y;
    this.cruiseAltitude = initialPosition.y + 15;       // Default flying height
    this.targetAltitude = 0;        // Target altitude for landing/takeoff
    this.velocity = [0, 0, 0];      // [vx, vy, vz] world velocity
    this.angle = 0;                 // Rotation angle (y-axis, in radians)
    this.speed = 0;                 // Current forward/backward speed
    this.maxSpeed = 0.2;            // Max speed limit
    this.acceleration = 0.003;      // Acceleration/deceleration rate
    this.rotationSpeed = 0.02;      // Turning speed (radians per frame)
    this.tiltAngle = 0;             // Current tilt (pitch) angle
    this.maxTilt = Math.PI/12;      // Max tilt (15 degrees)
    this.isLanding = false;         // True during landing sequence
    this.isTakingOff = false;       // True during takeoff sequence
    this.isonHelipad = true;        // True when landed on helipad
    this.rotorSpeed = 0;            // Current rotor speed (normalized 0-1)
    this.targetRotorSpeed = 0;      // Target speed for smooth transitions
    this.maxRotorSpeed = 10;        // Maximum rotation speed (radians per frame)
    this.rotorAcceleration = 0.02;  // How fast rotors speed up/slow down
    this.mainRotorAngle = 0;        // Current rotation angle of main rotor
    this.tailRotorAngle = 0;        // Current rotation angle of tail rotor
    this.takeoffSpeed = 0.2;        // Speed of ascent during takeoff
    this.hoverAmplitude = 0.1;      // Small vertical movement range
    this.hoverSpeed = 0.5;          // Speed of hover oscillation

    // bucket state system
    this.bucketDeployed = false;    // Bucket deployment state
    this.bucketHeight = 0;          // Bucket animation progress (0-1)
    this.bucketFull = false;        // Whether bucket contains water
    this.isOverLake = false;        // True when helicopter is over the lake
    this.isOnLake = false;          // True when landed on lake surface
    this.isFillingBucket = false;   // True during water collection
    this.fillStartTime = 0;         // When filling started
    this.fillDuration = 3000;      // Time to fill bucket (3 seconds)
    
    // Lake configuration
    this.lakePosition = { x: 0, y: 0.1, z: 55 };
    this.lakeRadius = 25;
    this.lakeHoverHeight = 2;       // Height above lake for water collection
    
    // Water drop system
    this.waterDrops = [];
    this.isDripping = false;
    this.dripInterval = null;
    this.dripDuration = 5000;

    // FIRE FIGHTING SYSTEM
    this.fireDetectionRadius = 8;   // Radius for detecting fires below helicopter
    this.fireExtinguishRadius = 6;  // Radius for water to extinguish fires
    this.firesArray = null;         // Reference to scene's fires array
    this.isOverFire = false;        // True when helicopter is positioned over a fire
    this.fireBelow = null;          // Reference to the fire directly below

    // Tilt 
    this.tiltAngle = 0;             // Current tilt (pitch) angle
    this.maxTilt = Math.PI/12;      // Max tilt (15 degrees)
    this.targetTiltAngle = 0;       // Target tilt angle for smooth transitions
    this.tiltSpeed = 0.05; 

    // Initialize textures and materials
    this.initTextures();
    this.initMaterials();
  }

  // Set reference to fires array from scene
  setFiresArray(firesArray) {
    this.firesArray = firesArray;
  }

  // Check if helicopter is over any fire
  checkFireProximity() {
    if (!this.firesArray || this.firesArray.length === 0) {
      this.isOverFire = false;
      this.fireBelow = null;
      return;
    }

    this.isOverFire = false;
    this.fireBelow = null;

    // Apply same transformations as in scene to get world coordinates
    const scaleFactor = 3.0; // Match scene scale factor
    const forestTranslation = { x: -10, z: -20 }; // Match scene forest translation

    for (let fireObj of this.firesArray) {
      if (!fireObj || !fireObj.fire || fireObj.fire.isExtinguished) continue;

      // Convert fire position to world coordinates
      const worldFireX = (fireObj.position.x + forestTranslation.x) * scaleFactor;
      const worldFireZ = (fireObj.position.z + forestTranslation.z) * scaleFactor;

      // Calculate distance from helicopter to fire (2D distance, ignoring height)
      const dx = this.position[0] - worldFireX;
      const dz = this.position[2] - worldFireZ;
      const distance = Math.sqrt(dx * dx + dz * dz);

      // Check if helicopter is within detection radius and at reasonable altitude
      if (distance <= this.fireDetectionRadius && this.altitude > 15 && this.altitude < 40) {
        this.isOverFire = true;
        this.fireBelow = fireObj;
        console.log(`Helicopter over fire! Distance: ${distance.toFixed(2)}, Fire position: (${worldFireX.toFixed(1)}, ${worldFireZ.toFixed(1)})`);
        break;
      }
    }
  }

  // Enhanced water dropping with fire extinguishing
  dropWater() {
    if (!this.bucketFull) {
      console.log("Cannot drop water - bucket is empty!");
      return;
    }

    console.log("Dropping water for fire fighting!");

    // Check if over fire when dropping water
    this.checkFireProximity();

    // Start dripping for 5 seconds
    this.isDripping = true;
    
    // Initial burst of drops with enhanced coverage for fire fighting
    const numDrops = this.isOverFire ? 20 : 10; // More drops when over fire
    const spreadRadius = this.isOverFire ? 4 : 2; // Wider spread for fire fighting
    
    for (let i = 0; i < numDrops; i++) {
      const offsetX = (Math.random() - 0.5) * spreadRadius;
      const offsetZ = (Math.random() - 0.5) * spreadRadius;
      
      const drop = new MyWaterDrop(
        this.scene,
        this.position[0] + offsetX,
        this.position[1] - 2 - (1 - this.bucketHeight) * 5,
        this.position[2] + offsetZ,
        this.firesArray, // Pass fires array to water drop
        3.0 // Scene scale factor
      );
      
      this.waterDrops.push(drop);
    }
    
    // Enhanced continuous dripping for fire fighting
    if (this.dripInterval) clearInterval(this.dripInterval);
    
    const dripFrequency = this.isOverFire ? 100 : 200; // Faster dripping over fires
    this.dripInterval = setInterval(() => {
      this.createFireFightingDrip();
    }, dripFrequency);
    
    // Attempt immediate fire extinguishing if positioned correctly
    if (this.isOverFire && this.fireBelow) {
      console.log("Attempting to extinguish fire directly below helicopter");
      this.attemptFireExtinguishing();
    }
    
    // Stop after duration
    setTimeout(() => {
      this.isDripping = false;
      this.bucketFull = false;
      if (this.dripInterval) {
        clearInterval(this.dripInterval);
        this.dripInterval = null;
      }
      console.log("Water dropping complete");
    }, this.dripDuration);
  }

  // Create water drips optimized for fire fighting
  createFireFightingDrip() {
    if (!this.bucketFull) return;
    
    const numDrops = this.isOverFire ? 4 : 2; // More drops when over fire
    const spreadRadius = this.isOverFire ? 3 : 1.5; // Focused spread for fire fighting
    
    for (let i = 0; i < numDrops; i++) {
      const offsetX = (Math.random() - 0.5) * spreadRadius;
      const offsetZ = (Math.random() - 0.5) * spreadRadius;
      
      const drop = new MyWaterDrop(
        this.scene,
        this.position[0] + offsetX,
        this.position[1] - 2 - (1 - this.bucketHeight) * 5,
        this.position[2] + offsetZ,
        this.firesArray, // Pass fires array for collision detection
        3.0 // Scene scale factor
      );
      
      this.waterDrops.push(drop);
    }
  }

  // Direct fire extinguishing attempt when helicopter is perfectly positioned
  attemptFireExtinguishing() {
    if (!this.fireBelow || !this.fireBelow.fire) return;

    // Calculate precise distance to fire
    const scaleFactor = 3.0;
    const forestTranslation = { x: -10, z: -20 };
    
    const worldFireX = (this.fireBelow.position.x + forestTranslation.x) * scaleFactor;
    const worldFireZ = (this.fireBelow.position.z + forestTranslation.z) * scaleFactor;
    
    const dx = this.position[0] - worldFireX;
    const dz = this.position[2] - worldFireZ;
    const distance = Math.sqrt(dx * dx + dz * dz);
    
    // If helicopter is well-positioned and at correct altitude, extinguish immediately
    if (distance <= this.fireExtinguishRadius && this.altitude > 15 && this.altitude < 35) {
      console.log(`Extinguishing fire at distance ${distance.toFixed(2)}!`);
      this.fireBelow.fire.extinguish();
    }
  }

  // Update method with enhanced fire detection
  update(elapsedTime) {
    const deltaTime = elapsedTime / 1000;

    // Continuously check fire proximity
    this.checkFireProximity();

    // Set target rotor speed based on helicopter state
    if (this.isTakingOff || (!this.isonHelipad && !this.isOnLake)) {
        this.targetRotorSpeed = 1; // Full speed when airborne
    } else if (this.isLanding) {
        this.targetRotorSpeed = 0.3; // Slower during landing
    } else if (this.isonHelipad || this.isOnLake) {
        this.targetRotorSpeed = this.isFillingBucket ? 0.3 : 0; // Idle or off
    } else {
        this.targetRotorSpeed = 1;
    }

    // Landing navigation logic
    if (this.isLanding && this.targetPosition) {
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
        // Close enough, stop horizontal movement
        this.velocity[0] = 0;
        this.velocity[2] = 0;
      }
    }

    // Smoothly interpolate rotor speed
    this.rotorSpeed += (this.targetRotorSpeed - this.rotorSpeed) * 
                      this.rotorAcceleration * deltaTime * 60;
    
    // Update rotor angles
    this.mainRotorAngle += this.rotorSpeed * this.maxRotorSpeed * deltaTime * 60;
    this.tailRotorAngle += this.rotorSpeed * this.maxRotorSpeed * 2 * deltaTime * 60;
    
    this.mainRotorAngle %= Math.PI * 2;
    this.tailRotorAngle %= Math.PI * 2;

    // Update position
    this.position[1] = this.altitude;
    this.position[0] += this.velocity[0] * deltaTime * 60;
    this.position[2] += this.velocity[2] * deltaTime * 60;

    // Check lake proximity
    this.checkIfOverLake();

    // Altitude control and landing/takeoff logic
    if (this.isTakingOff || this.isLanding) {
      if (this.isTakingOff) {
        const altitudeChange = (this.targetAltitude - this.altitude) * 0.8 * deltaTime;
        this.altitude += altitudeChange;
        
        // Deploy bucket after gaining some altitude (for both helipad and lake takeoffs)
        if (this.altitude > this.initPosition[1] + 3) {
          this.bucketDeployed = true;
        }
      }

      if (this.isLanding) {
        const altitudeChange = (this.targetAltitude - this.altitude) * 0.8 * deltaTime;
        this.altitude += altitudeChange;
        
        // Keep bucket deployed during landing approach
        // Only retract when very close to landing (final approach)
        const landingHeight = this.targetAltitude + 2;
        if (this.altitude > landingHeight) {
          this.bucketDeployed = true;
        } else {
          // Start retracting bucket during final approach
          this.bucketDeployed = false;
        }
      }

      // Check if reached target altitude
      if (Math.abs(this.altitude - this.targetAltitude) < 0.1) {
        this.altitude = this.targetAltitude;
        this.isTakingOff = false;
        this.isLanding = false;

        // Determine landing state
        this.isonHelipad = Math.abs(this.altitude - this.initPosition[1]) < 0.1 && 
                          !this.isOverLake;
        this.isOnLake = Math.abs(this.altitude - (this.lakePosition.y + this.lakeHoverHeight)) < 0.1 && 
                       this.isOverLake;

        if (this.isonHelipad) {
          this.tiltAngle = 0;
          this.velocity = [0, 0, 0];
          this.targetRotorSpeed = 0;
          this.bucketDeployed = false; // Always retract bucket on helipad
          this.bucketFull = false; // Empty bucket when returning to helipad
          console.log("Landed on helipad - bucket retracted");
        }

        if (this.isOnLake) {
          this.tiltAngle = 0;
          this.velocity = [0, 0, 0];
          this.targetRotorSpeed = 0.3; // Keep rotors spinning during water collection
          this.bucketDeployed = true; // Always deploy bucket on lake
          
          // Start filling process if bucket is empty
          if (!this.bucketFull && !this.isFillingBucket) {
            this.isFillingBucket = true;
            this.fillStartTime = Date.now();
            console.log("Landed on lake - bucket deployed, starting fill");
          }
        }
      }
    }

    // Handle bucket filling process
    if (this.isFillingBucket && this.isOnLake) {
      const fillElapsed = Date.now() - this.fillStartTime;
      if (fillElapsed >= this.fillDuration) {
        this.bucketFull = true;
        this.isFillingBucket = false;
        console.log("Bucket filled with water!");
      }
    }

    // Smooth bucket animation with consistent speed
    const bucketSpeed = 2.0 * deltaTime; // Faster animation
    if (this.bucketDeployed) {
      this.bucketHeight = Math.min(this.bucketHeight + bucketSpeed, 1);
    } else {
      this.bucketHeight = Math.max(this.bucketHeight - bucketSpeed, 0);
    }
    
    // Dynamic tilt for flight dynamics 
    if (!this.isLanding && !this.isonHelipad && !this.isOnLake) {
      const forwardSpeed = this.velocity[0] * Math.sin(this.angle) + this.velocity[2] * Math.cos(this.angle);
      
      // Calculate target tilt based on speed
      if (forwardSpeed > 0.01) {
        // Forward movement - tilt forward proportionally to speed
        const speedRatio = Math.min(forwardSpeed / (this.maxSpeed * this.speedFactor), 1);
        this.targetTiltAngle = this.maxTilt * speedRatio;
      } else if (forwardSpeed < -0.01) {
        // Backward movement - tilt backward proportionally to speed
        const speedRatio = Math.min(Math.abs(forwardSpeed) / (this.maxSpeed * this.speedFactor), 1);
        this.targetTiltAngle = -this.maxTilt * speedRatio * 0.5; // Less tilt for backward
      } else {
        // No significant movement - return to level
        this.targetTiltAngle = 0;
      }
      
      // Smoothly interpolate current tilt towards target tilt
      const tiltDifference = this.targetTiltAngle - this.tiltAngle;
      this.tiltAngle += tiltDifference * this.tiltSpeed * deltaTime * 60;
      
    } else {
      // When landing, on helipad, or on lake - smoothly return to level
      this.targetTiltAngle = 0;
      const tiltDifference = this.targetTiltAngle - this.tiltAngle;
      this.tiltAngle += tiltDifference * this.tiltSpeed * 2 * deltaTime * 60; // Faster leveling when landing
    }

    // Movement input handling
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
    
    // Natural deceleration
    if (!this.scene.activeKeys['KeyW'] && !this.scene.activeKeys['KeyS']) {
      this.velocity[0] *= 0.98;
      this.velocity[2] *= 0.98;
    }

    // Enhanced water dropping with fire detection
    if (this.scene.activeKeys['KeyO'] && !this.lastKeyOPressed && this.bucketFull) {
      this.dropWater();
    }

    this.lastKeyOPressed = this.scene.activeKeys['KeyO'] || false;
    
    // Occasional drips when bucket is full but not actively dripping
    if (this.bucketFull && !this.isDripping && Math.random() < 0.01) {
        this.createDrip();
    }

    // Update water drops with enhanced fire interaction
    for (let i = this.waterDrops.length - 1; i >= 0; i--) {
        this.waterDrops[i].update(deltaTime * 1000); // Convert to milliseconds
        if (!this.waterDrops[i].isActive()) {
            this.waterDrops.splice(i, 1);
        }
    }
  }

  // Legacy method for basic dripping (keep for compatibility)
  createDrip() {
    if (!this.bucketFull) return;
    
    const numDrops = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < numDrops; i++) {
        const offsetX = (Math.random() - 0.5) * 0.8; // spread
        const offsetZ = (Math.random() - 0.5) * 0.8;
        
        const drop = new MyWaterDrop(
            this.scene,
            this.position[0] + offsetX,
            this.position[1] - 2 - (1 - this.bucketHeight) * 5,
            this.position[2] + offsetZ,
            this.firesArray, // Pass fires array
            3.0 // Scene scale factor
        );
        
        this.waterDrops.push(drop);
    }
  }

  // Movement methods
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

  // takeoff logic with consistent bucket behavior
  takeOff() {
      if (this.isonHelipad) {
          // Taking off from helipad
          this.tiltAngle = 0;
          this.isTakingOff = true;
          this.isonHelipad = false;
          this.targetAltitude = this.cruiseAltitude;
          this.bucketDeployed = false; // Start with bucket retracted
          this.speed = 0;
          this.targetTiltAngle = 0;
      }
      else if (this.isOnLake && this.bucketFull) {
          // Taking off from lake
          this.tiltAngle = 0;
          this.isTakingOff = true;
          this.isOnLake = false;
          this.isFillingBucket = false; // Stop any ongoing filling
          this.targetAltitude = this.cruiseAltitude;
          this.bucketDeployed = true; // Keep bucket deployed initially
          this.speed = 0;
          this.targetTiltAngle = 0;
      }
  }

  // landing logic with intelligent destination selection
  land() {
      if (!this.bucketFull && !this.isOverLake && !this.isonHelipad && !this.isOnLake) {
          this.flyToHelipad();
          this.isLanding = true;
      }
      else if (this.isOverLake && !this.bucketFull && !this.isonHelipad && !this.isOnLake) {
          this.flyToFillBucket();
          this.isLanding = true;
      }
  }

  flyToFillBucket() {
    if (!this.isonHelipad && !this.isLanding && !this.bucketFull) {
      this.isLanding = true;
      this.targetAltitude = this.lakePosition.y + this.lakeHoverHeight;
      this.targetPosition = [this.lakePosition.x, this.lakePosition.y, this.lakePosition.z];
      this.speed *= 0.5;
      this.bucketDeployed = true; 
      console.log("Flying to lake to fill bucket");
    }
  }

  flyToHelipad() {
    if (!this.isonHelipad && !this.isLanding && !this.bucketFull) {
      this.isLanding = true;
      this.targetAltitude = this.initPosition[1];
      this.targetPosition = [...this.initPosition];
      this.speed *= 0.5;
      this.targetRotorSpeed = 0.3;
      console.log("Flying to helipad");
    }
  }

  resetPosition() {
      this.position = [...this.initPosition];
      this.altitude = this.initPosition[1];
      this.velocity = [0, 0, 0];
      this.angle = 0;
      this.speed = 0;
      this.tiltAngle = 0;
      
      // Reset all states
      this.isonHelipad = true;
      this.isOnLake = false;
      this.isLanding = false;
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
      
      console.log("Helicopter reset to helipad");
  }

  // Utility methods
  checkIfOverLake() {
    const distanceToLake = Math.sqrt(
      Math.pow(this.position[0] - this.lakePosition.x, 2) +
      Math.pow(this.position[2] - this.lakePosition.z, 2)
    );
    this.isOverLake = distanceToLake <= this.lakeRadius;
    return this.isOverLake;
  }

  checkAtHelipad() {
    const distance = Math.sqrt(
      Math.pow(this.position[0] - this.initPosition[0], 2) +
      Math.pow(this.position[2] - this.initPosition[2], 2)
    );
    return distance <= 3;
  }

  // Get current helicopter status with fire fighting info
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
      isFillingBucket: this.isFillingBucket
    };
  }

  initTextures() {
    this.bodyTexture = new CGFtexture(this.scene, 'images/heli_body.png');
    this.bodyDoorTexture = new CGFtexture(this.scene, 'images/heli_body2.png');
    this.bodyTexture3 = new CGFtexture(this.scene, 'images/heli_body3.png');
    this.metalTexture = new CGFtexture(this.scene, 'images/metal_plate.png');
    this.glassTexture = new CGFtexture(this.scene, 'images/heli_glass.png');
    this.rotorTexture = new CGFtexture(this.scene, 'images/carbon_fiber.png');
  }

  initMaterials() {
    // Door Material
    this.heliMatDoor = new CGFappearance(this.scene);
    this.heliMatDoor.setTexture(this.bodyDoorTexture);
    this.heliMatDoor.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMatDoor.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMatDoor.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMatDoor.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMatDoor.setShininess(30);

    // Body Material
    this.heliMat = new CGFappearance(this.scene);
    this.heliMat.setTexture(this.bodyTexture);
    this.heliMat.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat.setShininess(30);

    // Body Material 3
    this.heliMat3 = new CGFappearance(this.scene);
    this.heliMat3.setTexture(this.bodyTexture3);
    this.heliMat3.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat3.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat3.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat3.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat3.setShininess(30);

    // Cockpit Glass Material
    this.glassMat = new CGFappearance(this.scene);
    this.glassMat.setTexture(this.glassTexture);
    this.glassMat.setTextureWrap('REPEAT', 'REPEAT');
    this.glassMat.setAmbient(0.4, 0.4, 0.6, 0.5);  
    this.glassMat.setDiffuse(0.5, 0.5, 0.8, 0.5);  
    this.glassMat.setSpecular(1.0, 1.0, 1.0, 0.5); 
    this.glassMat.setShininess(150);

    // Metal Material
    this.metalMat = new CGFappearance(this.scene);
    this.metalMat.setTexture(this.metalTexture);
    this.metalMat.setTextureWrap('REPEAT', 'REPEAT');
    this.metalMat.setAmbient(0.3, 0.3, 0.3, 1);
    this.metalMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.metalMat.setSpecular(0.9, 0.9, 0.9, 1);
    this.metalMat.setShininess(100);

    // Rotor Material
    this.rotorMat = new CGFappearance(this.scene);
    this.rotorMat.setTexture(this.rotorTexture);
    this.rotorMat.setTextureWrap('REPEAT', 'REPEAT');
    this.rotorMat.setAmbient(0.2, 0.2, 0.2, 1);
    this.rotorMat.setDiffuse(0.5, 0.5, 0.5, 1);
    this.rotorMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.rotorMat.setShininess(10);
  }

  display() {
    const s = this.scene;
    
    // Apply helicopter transformations
    s.pushMatrix();
      s.translate(
        this.position[0], 
        this.position[1]-18.9, 
        this.position[2]
      );
      s.rotate(this.angle, 0, 1, 0);
      s.rotate(this.tiltAngle, 1, 0, 0);

    // Main body
    s.pushMatrix();
      s.translate(0, 20.2, 0);
      s.scale(1.4, 1, 4);
      this.heliMat3.apply();
      this.body.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(0, 20.5, -0.4);
      s.scale(1.4, 1.3, 3.8);
      this.heliMatDoor.apply();
      this.body.display();
    s.popMatrix();

    // Cockpit (glass)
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

    // Main rotor blades (4 blades) 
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

    // Tail rotor blades (2 blades)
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

    // Landing skids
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
    
    // right skid support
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

    // left skid support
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

    
      if (this.bucketHeight > 0) {
        s.pushMatrix();
          s.translate(0, 18 - (1 - this.bucketHeight) * 5, 0);
          s.rotate(Math.PI/2, 1, 0, 0);
          this.heliMat.apply();
          this.bucket.display();
        s.popMatrix();

        // Rope - only show if bucket is deployed
        s.pushMatrix();
          s.translate(0, 18.5 - (1 - this.bucketHeight) * 2.5, 0);
          s.scale(0.05, this.bucketHeight * 2, 0.05);
          this.metalMat.apply();
          this.rope.display();
        s.popMatrix();
      }

      s.popMatrix();  
      
      // Water drops display
      for (let drop of this.waterDrops) {
          drop.display();
      }
      
  }
}