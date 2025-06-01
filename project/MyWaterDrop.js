// MyWaterDrop.js
import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCube } from './MyCube.js';

export class MyWaterDrop extends CGFobject {
    constructor(scene, x, y, z, firesArray = null, sceneScaleFactor = 3.0) {
        super(scene);
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.z = z;
        
        // Fire extinguishing system
        this.firesArray = firesArray;
        this.sceneScaleFactor = sceneScaleFactor;
        this.fireCollisionRadius = 4.0; // Radius for detecting collision with fires
        this.hasHitFire = false; // Track if this drop has already hit a fire
        
        // Simple cube as water drop
        this.cube = new MyCube(scene);
        
        // Enhanced water material with better visual effects
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.2, 0.4, 0.8, 0.8); // Slightly transparent
        this.material.setDiffuse(0.3, 0.6, 1.0, 0.8);
        this.material.setSpecular(0.8, 0.9, 1.0, 0.8);
        this.material.setEmission(0.1, 0.2, 0.3, 0.8); // Slight glow
        this.material.setShininess(100);
        
        // Animation properties
        this.speed = 0.1 + Math.random() * 0.05;
        this.lifetime = 3000 + Math.random() * 1000; // 3-4 seconds (longer for fire fighting)
        this.age = 0;
        this.active = true;
        
        // Enhanced physics
        this.gravity = 0.15; // Stronger gravity for more realistic fall
        this.horizontalDrift = (Math.random() - 0.5) * 0.02; // Slight wind effect
        this.rotation = Math.random() * Math.PI * 2; // Random rotation
        this.rotationSpeed = (Math.random() - 0.5) * 0.1; // Rotation animation
        
        // Visual effects
        this.scale = 0.8 + Math.random() * 0.4; // Size variation
        this.pulse = Math.random() * Math.PI * 2; // Pulsing animation phase
    }
    
    /**
     * Check collision with fires and handle extinguishing
     */
    checkFireCollision() {
        if (!this.firesArray || this.firesArray.length === 0 || this.hasHitFire) {
            return false;
        }
        
        // Transform drop position to match fire coordinate system
        const forestTranslation = { x: -10, z: -20 }; // Match scene forest translation
        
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
            
            // Check collision (fire extends upward, so check if drop is within fire volume)
            if (distance <= this.fireCollisionRadius && this.y > worldFireY && this.y < worldFireY + 8) {
                console.log(`💧🔥 Water drop hit fire! Distance: ${distance.toFixed(2)}`);
                
                // Register hit with the fire
                const fireExtinguished = fireObj.fire.onWaterHit();
                this.hasHitFire = true;
                
                // Create splash effect
                this.createSplashEffect();
                
                if (fireExtinguished) {
                    console.log("🔥➡️💨 Fire completely extinguished by water drop!");
                }
                
                // Deactivate this water drop after hitting fire
                this.active = false;
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * Create visual splash effect when water hits fire
     */
    createSplashEffect() {
        // Create steam/splash effect
        // This could be enhanced with particle system
        console.log("💥💨 Splash effect created - water hits fire!");
        
        // Optional: Change water drop appearance to steam
        this.material.setAmbient(0.7, 0.7, 0.7, 0.5);
        this.material.setDiffuse(0.8, 0.8, 0.8, 0.5);
        this.material.setEmission(0.3, 0.3, 0.3, 0.5);
    }
        
    update(deltaTime) {
        if (!this.active) return;
        
        const deltaSeconds = deltaTime / 1000;
        
        // Enhanced physics simulation
        this.y -= this.speed * deltaSeconds * 5; 
        this.y -= this.gravity * deltaSeconds * 10; // Gravity acceleration
        
        // Horizontal drift (wind effect)
        this.x += this.horizontalDrift * deltaSeconds * 10;
        this.z += this.horizontalDrift * 0.5 * deltaSeconds * 10;
        
        // Rotation animation
        this.rotation += this.rotationSpeed * deltaSeconds * 10;
        
        // Update age
        this.age += deltaTime;
        
        // Check for fire collision
        this.checkFireCollision();
        
        // Deactivate if hit ground or exceeded lifetime
        if (this.age >= this.lifetime || this.y <= 0) {
            this.active = false;
        }
    }
    
    display() {
        if (!this.active) return;
        
        const s = this.scene;
        
        s.pushMatrix();
        
        // Position
        s.translate(this.x, this.y, this.z);
        
        // Rotation animation
        s.rotate(this.rotation, 1, 1, 0);
        
        // Pulsing scale animation
        const pulseScale = 0.9 + 0.1 * Math.sin(this.age * 0.01 + this.pulse);
        const currentScale = this.scale * pulseScale;
        
        // Scale based on fire collision
        if (this.hasHitFire) {
            // Slightly larger when hitting fire (steam effect)
            s.scale(currentScale * 1.5, currentScale * 0.8, currentScale * 1.5);
        } else {
            // Normal water drop
            s.scale(currentScale * 0.2, currentScale * 0.2, currentScale * 0.2);
        }
        
        // Apply material
        this.material.apply();
        
        // Display cube
        this.cube.display();
        
        s.popMatrix();
    }
    
    isActive() {
        return this.active;
    }
}
