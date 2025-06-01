import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCube } from './MyCube.js';

/**
 * MyWaterDrop - Represents individual water drops for fire fighting
 * Features:
 * - Realistic physics with gravity and wind effects
 * - Fire collision detection and extinguishing
 * - Visual effects including splash animations
 * - Automatic lifetime management
 * - Dynamic scaling and rotation animations
 */
export class MyWaterDrop extends CGFobject {
    constructor(scene, x, y, z, firesArray = null, sceneScaleFactor = 3.0) {
        super(scene);
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.z = z;
        
        // Fire extinguishing system integration
        this.firesArray = firesArray;
        this.sceneScaleFactor = sceneScaleFactor;
        this.fireCollisionRadius = 4.0; // Detection radius for fire collision
        this.hasHitFire = false; // Prevents multiple hits from same drop
        
        // Visual representation (simple cube)
        this.cube = new MyCube(scene);
        
        // Enhanced water material with transparency and glow effects
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.2, 0.4, 0.8, 0.8);
        this.material.setDiffuse(0.3, 0.6, 1.0, 0.8);
        this.material.setSpecular(0.8, 0.9, 1.0, 0.8);
        this.material.setEmission(0.1, 0.2, 0.3, 0.8); // Slight blue glow
        this.material.setShininess(100);
        
        // Physics and animation properties
        this.speed = 0.1 + Math.random() * 0.05; // Initial vertical speed
        this.lifetime = 3000 + Math.random() * 1000; // 3-4 seconds lifespan
        this.age = 0; // Current age in milliseconds
        this.active = true; // Whether drop is still active
        
        // Enhanced physics simulation
        this.gravity = 0.15; // Gravitational acceleration
        this.horizontalDrift = (Math.random() - 0.5) * 0.02; // Wind effect
        this.rotation = Math.random() * Math.PI * 2; // Initial rotation
        this.rotationSpeed = (Math.random() - 0.5) * 0.1; // Rotation animation speed
        
        // Visual effects properties
        this.scale = 0.8 + Math.random() * 0.4; // Size variation
        this.pulse = Math.random() * Math.PI * 2; // Pulsing animation phase
    }
    
    /**
     * Check for collision with fires and handle extinguishing effects
     * @returns {boolean} True if collision occurred
     */
    checkFireCollision() {
        if (!this.firesArray || this.firesArray.length === 0 || this.hasHitFire) {
            return false;
        }
        
        // Transform drop position to match fire coordinate system
        const forestTranslation = { x: -10, z: -20 }; // Match scene transformations
        
        for (let fireObj of this.firesArray) {
            if (!fireObj || !fireObj.fire || fireObj.fire.isExtinguished) continue;
            
            // Convert fire position to world coordinates
            const worldFireX = (fireObj.position.x + forestTranslation.x) * this.sceneScaleFactor;
            const worldFireZ = (fireObj.position.z + forestTranslation.z) * this.sceneScaleFactor;
            const worldFireY = 0; // Fires are at ground level
            
            // Calculate 3D distance from water drop to fire
            const dx = this.x - worldFireX;
            const dy = this.y - worldFireY;
            const dz = this.z - worldFireZ;
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            // Check collision within fire volume (fire extends upward)
            if (distance <= this.fireCollisionRadius && this.y > worldFireY && this.y < worldFireY + 8) {
                // Register successful hit
                const fireExtinguished = fireObj.fire.onWaterHit();
                this.hasHitFire = true;
                
                // Create visual splash effect
                this.createSplashEffect();
                
                // Deactivate this water drop after hitting fire
                this.active = false;
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * Create visual splash effect when water hits fire
     * Transforms water drop appearance to represent steam/splash
     */
    createSplashEffect() {
        // Transform appearance to steam/splash effect
        this.material.setAmbient(0.7, 0.7, 0.7, 0.5);
        this.material.setDiffuse(0.8, 0.8, 0.8, 0.5);
        this.material.setEmission(0.3, 0.3, 0.3, 0.5);
    }
        
    /**
     * Update water drop physics, collision detection, and animation
     * @param {number} deltaTime - Time elapsed since last update (milliseconds)
     */
    update(deltaTime) {
        if (!this.active) return;
        
        const deltaSeconds = deltaTime / 1000;
        
        // Apply realistic physics simulation
        this.y -= this.speed * deltaSeconds * 5; // Vertical movement
        this.y -= this.gravity * deltaSeconds * 10; // Gravity acceleration
        
        // Apply wind effects for realism
        this.x += this.horizontalDrift * deltaSeconds * 10; // Horizontal drift
        this.z += this.horizontalDrift * 0.5 * deltaSeconds * 10; // Depth drift
        
        // Update rotation for visual appeal
        this.rotation += this.rotationSpeed * deltaSeconds * 10;
        
        // Track drop age
        this.age += deltaTime;
        
        // Check for fire collision
        this.checkFireCollision();
        
        // Deactivate drop if it hits ground or exceeds lifetime
        if (this.age >= this.lifetime || this.y <= 0) {
            this.active = false;
        }
    }
    
    /**
     * Render the water drop with visual effects
     */
    display() {
        if (!this.active) return;
        
        const s = this.scene;
        
        s.pushMatrix();
        
        // Position the drop in world space
        s.translate(this.x, this.y, this.z);
        
        // Apply rotation animation for dynamic visual effect
        s.rotate(this.rotation, 1, 1, 0);
        
        // Calculate pulsing scale animation
        const pulseScale = 0.9 + 0.1 * Math.sin(this.age * 0.01 + this.pulse);
        const currentScale = this.scale * pulseScale;
        
        // Apply different scaling based on collision state
        if (this.hasHitFire) {
            // Steam effect - larger and flatter when hitting fire
            s.scale(currentScale * 1.5, currentScale * 0.8, currentScale * 1.5);
        } else {
            // Normal water drop - small and compact
            s.scale(currentScale * 0.2, currentScale * 0.2, currentScale * 0.2);
        }
        
        // Apply water material with transparency
        this.material.apply();
        
        // Render the drop geometry
        this.cube.display();
        
        s.popMatrix();
    }
    
    /**
     * Check if water drop is still active
     * @returns {boolean} True if drop should continue to exist
     */
    isActive() {
        return this.active;
    }
}