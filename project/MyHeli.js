import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCone } from './MyCone.js';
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

    // In the constructor, replace the tail rotor components with:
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
    this.cruiseAltitude = initialPosition.y + 20;       // Default flying height
    this.targetAltitude = 0;        // Target altitude for landing/takeoff
    this.velocity = [0, 0, 0];      // [vx, vy, vz] world velocity
    this.angle = 0;                 // Rotation angle (y-axis, in radians)
    this.speed = 0;                 // Current forward/backward speed
    this.maxSpeed = 0.2;            // Max speed limit
    this.acceleration = 0.003;      // Acceleration/deceleration rate
    this.rotationSpeed = 0.02;      // Turning speed (radians per frame)
    this.tiltAngle = 0;             // Current tilt (pitch) angle
    this.maxTilt = Math.PI/12;      // Max tilt (15 degrees)
    this.bucketDeployed = false;    // Water bucket state (deployed/retracted)
    this.bucketHeight = 0;          // Bucket animation progress (0-1)
    this.isLanding = false;         // True during landing sequence
    this.isTakingOff = false;       // True during takeoff sequence
    this.isOnGround = true;         // True when landed
    this.rotorSpeed = 0;            // Current rotor speed (normalized 0-1)
    this.targetRotorSpeed = 0;      // Target speed for smooth transitions
    this.maxRotorSpeed = 10;        // Maximum rotation speed (radians per frame)
    this.rotorAcceleration = 0.02;  // How fast rotors speed up/slow down
    this.mainRotorAngle = 0;        // Current rotation angle of main rotor
    this.tailRotorAngle = 0;        // Current rotation angle of tail rotor
    this.takeoffSpeed = 0.2;    // Speed of ascent during takeoff
    this.hoverAmplitude = 0.1;  // Small vertical movement range
    this.hoverSpeed = 0.5;      // Speed of hover oscillation

    // Bucket state system
    this.lakePosition = { x: 0, y: 0.1, z: 55 };
    this.lakeRadius = 25;
    this.isOverLake = false;
    this.isFillingBucket = false;
    this.fillStartTime = 0;
    this.bucketFull = false;

    
    // Initialize textures  
    this.initTextures();
    // Initialize materials
    this.initMaterials();
  }

  // Handle Heli Movements 
  // Update method to handle animation and physics
  update(elapsedTime) {
    const deltaTime = elapsedTime / 1000; // Convert ms to seconds

    // Set target rotor speed based on helicopter state
    if (this.isTakingOff || !this.isOnGround) {
      this.targetRotorSpeed = 1; // Full speed when airborne
    } else if (this.isLanding) {
      this.targetRotorSpeed = 0.3; // Reduced speed when landing
    } else if (this.isOnGround) {
      this.targetRotorSpeed = 0; // Stopped when on ground
    } else {
      this.targetRotorSpeed = 1;
    }
    
    if (this.isLanding && this.targetPosition) {
      const distanceToTarget = Math.sqrt(
        Math.pow(this.position[0] - this.targetPosition[0], 2) +
        Math.pow(this.position[2] - this.targetPosition[2], 2)
      );

      // If far from target, navigate to it
      if (distanceToTarget > 1.0) {
        const directionX = this.targetPosition[0] - this.position[0];
        const directionZ = this.targetPosition[2] - this.position[2];
        
        // Calculate target angle
        const targetAngle = Math.atan2(directionX, directionZ);
        
        // Smoothly turn towards target
        let angleDiff = targetAngle - this.angle;
        // Normalize angle difference to [-π, π]
        angleDiff = ((angleDiff + Math.PI) % (2 * Math.PI)) - Math.PI;
        
        // Turn gradually
        if (Math.abs(angleDiff) > 0.1) {
          this.angle += Math.sign(angleDiff) * Math.min(this.rotationSpeed * 2 * deltaTime * 60, Math.abs(angleDiff));
        }
        
        // Move forward if roughly facing the target
        if (Math.abs(angleDiff) < Math.PI/4) {
          const speed = 0.1 * this.speedFactor;
          this.velocity[0] = Math.sin(this.angle) * speed;
          this.velocity[2] = Math.cos(this.angle) * speed;
        }
      } else {
        // Close enough, stop moving horizontally
        this.velocity[0] = 0;
        this.velocity[2] = 0;
      }
    }


    // Smoothly interpolate rotor speed toward target
    this.rotorSpeed += (this.targetRotorSpeed - this.rotorSpeed) * 
                      this.rotorAcceleration * deltaTime * 60;
    
    // Update rotor angles
    this.mainRotorAngle += this.rotorSpeed * this.maxRotorSpeed * deltaTime * 60;
    this.tailRotorAngle += this.rotorSpeed * this.maxRotorSpeed * 2 * deltaTime * 60;
    
    // Keep angles in 0-2PI range
    this.mainRotorAngle %= Math.PI * 2;
    this.tailRotorAngle %= Math.PI * 2;

    // Update position with current altitude
    this.position[1] = this.altitude;
    this.position[0] += this.velocity[0] * deltaTime * 60;
    this.position[1] += this.velocity[1] * deltaTime * 60;
    this.position[2] += this.velocity[2] * deltaTime * 60;

    // Altitude control (takeoff/landing)
    if (this.isTakingOff || this.isLanding) {
      // Only start ascending if rotors are at least 90% of max speed during takeoff
      if (!this.isTakingOff || this.rotorSpeed >= 0.9) {
        // Smooth altitude transition
        const altitudeChange = (this.targetAltitude - this.altitude) * 0.5 * deltaTime;
        this.altitude += altitudeChange;
      }

      // Automatic bucket control:
      // - Deploys at 30% cruise altitude during takeoff
      // - Retracts at 50% cruise altitude during landing
      if (this.isTakingOff && this.altitude > this.cruiseAltitude * 0.3) {
        this.bucketDeployed = true;
      }
      if (this.isLanding && this.altitude < this.cruiseAltitude * 0.5) {
        this.bucketDeployed = false;
      }
      
      // Snap to target altitude when close enough
      if (Math.abs(this.altitude - this.targetAltitude) < 0.1) {
        this.altitude = this.targetAltitude;
        this.isTakingOff = false;
        this.isLanding = false;
        // Check if we're at the initial position (helipad) height
        this.isOnGround = Math.abs(this.altitude - this.initPosition[1]) < 0.1;
        
        // Force tilt to zero when landing is complete
        if (this.isOnGround) {
          this.tiltAngle = 0;
          this.velocity = [0, 0, 0]; // Stop movement
          // Set target to 0, but let the rotor speed interpolate naturally
          this.targetRotorSpeed = 0;
        }
      }
      
      // During landing, gradually reduce tilt as altitude decreases
      if (this.isLanding) {
        // Calculate progress (0 to 1) of landing
        const landingProgress = 1 - (this.altitude / this.cruiseAltitude);
        // Interpolate tilt angle based on landing progress
        this.tiltAngle *= (1 - landingProgress * 0.1 * deltaTime * 60);
      }
    }

    // Animate bucket deployment/retraction
    const bucketSpeed = 0.5 * deltaTime;
    if (this.bucketDeployed) {
      this.bucketHeight = Math.min(this.bucketHeight + bucketSpeed, 1);
    } else {
      this.bucketHeight = Math.max(this.bucketHeight - bucketSpeed, 0);
    }
    
    // Dynamic tilt (forward/backward leaning) - only when not landing
    if (!this.isLanding && !this.isOnGround) {
      const forwardSpeed = this.velocity[0] * Math.sin(this.angle) + this.velocity[2] * Math.cos(this.angle);

      if (forwardSpeed > 0) {
        this.tiltAngle = Math.min(this.tiltAngle + 0.01 * deltaTime * 60, this.maxTilt);
      } else if (forwardSpeed < 0) {
        this.tiltAngle = Math.max(this.tiltAngle - 0.01 * deltaTime * 60, -this.maxTilt);
      } else {
        this.tiltAngle *= 0.95;
      }
    }

    // Continue accelerating while W is pressed, even at max tilt
    if (this.scene.activeKeys['KeyW'] && !this.isOnGround) {
      const accel = this.acceleration * deltaTime * 60;
      this.velocity[0] += Math.sin(this.angle) * accel;
      this.velocity[2] += Math.cos(this.angle) * accel;
    }

    // Continue decelerating while S is pressed
    if (this.scene.activeKeys['KeyS'] && !this.isOnGround) {
      const decel = this.acceleration * deltaTime * 60;
      this.velocity[0] -= Math.sin(this.angle) * decel * 0.5;
      this.velocity[2] -= Math.cos(this.angle) * decel * 0.5;
    }
    
    // Update position if airborne
    if (!this.isOnGround) {
      this.position[0] += this.velocity[0] * deltaTime * 60;
      this.position[2] += this.velocity[2] * deltaTime * 60;
    }
    
    // Natural deceleration (only when no keys are pressed)
    if (!this.scene.activeKeys['KeyW'] && !this.scene.activeKeys['KeyS']) {
      this.velocity[0] *= 0.98;
      this.velocity[2] *= 0.98;
    }

    // Update bucket behavior
    this.updateBucketBehavior(deltaTime);
  }

  // Turns the helicopter by a specified angle (in radians)

  turn(v) {
      if (!this.isOnGround) {
          this.angle += v;
          // Update velocity direction while maintaining magnitude
          const speed = Math.sqrt(this.velocity[0]**2 + this.velocity[2]**2);
          if (speed > 0) {
              this.velocity[0] = Math.sin(this.angle) * speed;
              this.velocity[2] = Math.cos(this.angle) * speed;
          }
      }
  }

  // Accelerates/decelerates the helicopter by a specified amount
  accelerate(v) {
      if (!this.isOnGround) {
          // Calculate current speed
          const speed = Math.sqrt(this.velocity[0]**2 + this.velocity[2]**2);
          
          // Apply acceleration with speed factor
          const accelerationAmount = v * this.speedFactor;
          const newSpeed = Math.max(0, speed + accelerationAmount);
          
          if (speed > 0) {
              // Maintain direction but change magnitude
              const ratio = newSpeed / speed;
              this.velocity[0] *= ratio;
              this.velocity[2] *= ratio;
          } else {
              // If currently stopped, start moving in current facing direction
              this.velocity[0] = Math.sin(this.angle) * newSpeed;
              this.velocity[2] = Math.cos(this.angle) * newSpeed;
          }
          
          // Enforce speed limits (also affected by speed factor)
          const effectiveMaxSpeed = this.maxSpeed * this.speedFactor;
          if (newSpeed > effectiveMaxSpeed) {
              const ratio = effectiveMaxSpeed / newSpeed;
              this.velocity[0] *= ratio;
              this.velocity[2] *= ratio;
          }
      }
  }

  moveForward() {
      if (!this.isOnGround) {
          this.accelerate(this.acceleration * 0.2 * this.speedFactor);
      }
  }

  moveBackward() {
      if (!this.isOnGround) {
          this.accelerate(-this.acceleration * 0.5 * this.speedFactor);
      }
  }


  /** Rotates counterclockwise (y-axis) */
  turnLeft() {
      if (!this.isOnGround) {
          this.turn(this.rotationSpeed * this.speedFactor);
      }
  }

  /** Rotates clockwise (y-axis) */
  turnRight() {
      if (!this.isOnGround) {
          this.turn(-this.rotationSpeed * this.speedFactor);
      }
  }

  /** Initiates takeoff sequence:
   * - Rises to cruiseAltitude
   * - Automatically deploys bucket
   */
  takeOff() {
    if (this.isOnGround) {
      this.tiltAngle = 0; // Reset tilt angle
      this.isTakingOff = true;
      this.isOnGround = false;
      this.targetAltitude = this.cruiseAltitude;
      this.bucketDeployed = true;
      this.speed = 0;
    }
  }


  /** Initiates landing sequence:
   * - Descends to ground (y=0)
   * - Reduces speed by 50%
   * - Automatically retracts bucket
   */
  land() {
    if (!this.isOverLake && !this.bucketFull) {
      this.flyToHelipad();
    }
    else if (this.isOverLake && !this.bucketFull) {
      this.flyToFillBucket();
    }
     
  }
  flyToFillBucket() {
    if (!this.isOnGround && !this.isLanding) {
      this.isLanding = true;
      this.targetAltitude = this.lakePosition.y + 2; // Hover above water
      this.targetPosition = [this.lakePosition.x, this.lakePosition.y, this.lakePosition.z]; // Fly to lake position
      this.speed *= 0.5; // Reduce speed for landing
      this.bucketDeployed = true; // Ensure bucket is deployed
    }
  }

  flyToHelipad() {
    if (!this.isOnGround && !this.isLanding) {
      this.isLanding = true;
      this.targetAltitude = this.initPosition[1];
      this.targetPosition = [...this.initPosition]; // Usar a posição inicial (helipad)
      this.speed *= 0.5;
      this.bucketDeployed = false;
      this.targetRotorSpeed = 0.3;
    }
  }

  resetPosition() {
      // Reset position to initial position (keeping y coordinate)
      this.position = [...this.initPosition];
      this.altitude = this.initPosition[1];
      
      // Reset movement properties
      this.velocity = [0, 0, 0];
      this.angle = 0;
      this.speed = 0;
      this.tiltAngle = 0;
      
      // Ensure helicopter is on ground
      this.isOnGround = true;
      this.isLanding = false;
      this.isTakingOff = false;
      
      // Stop rotors
      this.rotorSpeed = 0;
      this.targetRotorSpeed = 0;
      
      // Retract bucket
      this.bucketDeployed = false;
      this.bucketHeight = 0;
  }

  // Bucket state system methods
  checkIfOverLake() {
    const distanceToLake = Math.sqrt(
      Math.pow(this.position[0] - this.lakePosition.x, 2) +
      Math.pow(this.position[2] - this.lakePosition.z, 2)
    );
    this.isOverLake = distanceToLake <= this.lakeRadius;
    return this.isOverLake;
  }

  updateBucketBehavior(deltaTime) {
      this.checkIfOverLake();
      
      // State 1: At helipad - start rotors and takeoff
      if (this.isOnGround && this.checkAtHelipad() && this.isTakingOff) {
          this.targetRotorSpeed = 1;
      }
      
      // State 2: Landing on lake - descend to water
      if (this.isLanding && this.isOverLake) {
          this.bucketDeployed = true;
          
          // Se estiver perto o suficiente da água, considera que o balde tocou
          if (this.altitude <= this.lakePosition.y + 2) {
              this.isLanding = false;
              this.isOnGround = true;
              this.targetRotorSpeed = 0;
          }
      }
      
      // State 3: Filling bucket - ascend when full
      if (this.isFillingBucket) {
          const fillDuration = Date.now() - this.fillStartTime;
          
          if (fillDuration > 3000) { // 3 seconds to fill
              this.bucketFull = true;
              this.isFillingBucket = false;
              this.targetAltitude = this.cruiseAltitude;
              
              // Ascend vertically to cruise altitude
              if (this.altitude < this.cruiseAltitude) {
                  this.altitude += 0.3;
              }
          }
      }
  }

  checkAtHelipad() {
    const distance = Math.sqrt(
      Math.pow(this.position[0] - this.initPosition[0], 2) +
      Math.pow(this.position[2] - this.initPosition[2], 2)
    );
    return distance <= 3;
  }

  initTextures() {
    // Load high-resolution textures
    this.bodyTexture = new CGFtexture(this.scene, 'images/heli_body.png');
    this.bodyDoorTexture = new CGFtexture(this.scene, 'images/heli_body2.png');
    this.bodyTexture3 = new CGFtexture(this.scene, 'images/heli_body3.png');
    this.metalTexture = new CGFtexture(this.scene, 'images/metal_plate.png');
    this.glassTexture = new CGFtexture(this.scene, 'images/heli_glass.png');
    this.rotorTexture = new CGFtexture(this.scene, 'images/carbon_fiber.png');
  }

  initMaterials() {

    // --- Door Material ---
    this.heliMatDoor = new CGFappearance(this.scene);
    this.heliMatDoor.setTexture(this.bodyDoorTexture);
    this.heliMatDoor.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMatDoor.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMatDoor.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMatDoor.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMatDoor.setShininess(30);


    // --- Body Material ---
    this.heliMat = new CGFappearance(this.scene);
    this.heliMat.setTexture(this.bodyTexture);
    this.heliMat.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat.setShininess(30);

    // --- Body Material 3 ---
    this.heliMat3 = new CGFappearance(this.scene);
    this.heliMat3.setTexture(this.bodyTexture3);
    this.heliMat3.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat3.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat3.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat3.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat3.setShininess(30);

    // --- Cockpit Glass Material ---
    this.glassMat = new CGFappearance(this.scene);
    this.glassMat.setTexture(this.glassTexture);
    this.glassMat.setTextureWrap('REPEAT', 'REPEAT');
    this.glassMat.setAmbient(0.4, 0.4, 0.6, 0.5);  
    this.glassMat.setDiffuse(0.5, 0.5, 0.8, 0.5);  
    this.glassMat.setSpecular(1.0, 1.0, 1.0, 0.5); 
    this.glassMat.setShininess(150);


    // --- Metal Material ---
    this.metalMat = new CGFappearance(this.scene);
    this.metalMat.setTexture(this.metalTexture);
    this.metalMat.setTextureWrap('REPEAT', 'REPEAT');
    this.metalMat.setAmbient(0.3, 0.3, 0.3, 1);
    this.metalMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.metalMat.setSpecular(0.9, 0.9, 0.9, 1);
    this.metalMat.setShininess(100);

    // --- Rotor Material ---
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
      s.scale(0.3, 0.3, 9); // Longer tail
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
        s.rotate(this.mainRotorAngle + (i * Math.PI/2), 0, 1, 0); // Added base rotation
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
        s.rotate(this.tailRotorAngle + (i * Math.PI), 1, 0, 0); // Added base rotation
        s.translate(0, 0, 0.5); 
        s.scale(0.05, 0.3, 1.5); 
        this.metalMat.apply();
        this.tailRotorBlade.display();
      s.popMatrix();
    }

    // left skid 
    s.pushMatrix();
      s.translate(0.8, 18.9, -0.4);
      s.rotate(Math.PI/2, 1, 0, 0);
      s.scale(0.08, 3.5, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    // right skid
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

    
  }
}