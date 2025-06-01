import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCone } from './MyCone.js';
import { MyPyramid } from './MyPyramid.js';
import { MyCylinder } from './MyCylinder.js';

export class MyFire extends CGFobject {
    constructor(scene, intensity = 1.0) {
        super(scene);
        this.intensity = intensity;
        this.time = 0;
        
        // FIRE EXTINGUISHING SYSTEM
        this.isExtinguished = false;        // Fire extinguishing state
        this.extinguishProgress = 0;        // Extinguishing animation progress (0-1)
        this.extinguishSpeed = 0.02;        // Speed of extinguishing animation
        this.fadeOutDuration = 2000;        // Duration of fade-out in milliseconds
        this.extinguishStartTime = 0;       // When extinguishing started
        this.smokeEmissionTime = 1000;      // Duration of smoke emission after extinguishing
        this.waterHitCount = 0;             // Number of water drops that hit this fire
        this.waterHitsRequired = 3;         // Water hits needed to extinguish
        
        // Create flame components with different sizes - more flames, more realistic
        this.flames = [];
        this.numFlames = 18; // More flames for denser effect (increased from 15)
        
        // Create multiple flame layers with realistic tapering
        for (let i = 0; i < this.numFlames; i++) {
            // Calculate height and radius to create natural conic shape - ENHANCED HEIGHT
            // Height range: 1.0 to 2.2 units (increased for better visibility)
            const heightLayer = i / this.numFlames; // 0 to 1
            const baseRadius = 2.0 - (heightLayer * 1.3); // 2.0 at bottom, 0.7 at top (wider base)
            const height = 1.0 + heightLayer * 1.2; // 1.0 at bottom, 2.2 at top (higher flames)
            
            this.flames.push({
                cone: new MyCone(scene, 8, 1),
                pyramid: new MyPyramid(scene, 6, 1),
                baseHeight: heightLayer * 0.6, // Base height of flame (higher)
                maxHeight: height,
                baseRadius: baseRadius,
                angle: (Math.PI * 2 * i) / this.numFlames + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                flickerSpeed: 0.5 + Math.random() * 0.7 // Slightly wider variation
            });
        }
        
        // Create embers/sparks - adjusted for new fire height
        // Ember height: 0.5 to 3.5 units (adjusted to match new flame height)
        this.embers = [];
        this.numEmbers = 18; // More embers for better effect (increased from 15)
        for (let i = 0; i < this.numEmbers; i++) {
            this.embers.push({
                cylinder: new MyCylinder(scene, 4, 1),
                x: (Math.random() - 0.5) * 4.0, // Wider area (increased from 3.5)
                y: Math.random() * 3.0 + 0.5, // Adjusted height (3.0 instead of 2.5)
                z: (Math.random() - 0.5) * 4.0, // Wider area (increased from 3.5)
                scale: 0.015 + Math.random() * 0.025, // Slightly larger embers
                phase: Math.random() * Math.PI * 2,
                speed: 0.25 + Math.random() * 0.45 // Slightly slower for more realistic effect
            });
        }
        
        this.initMaterials();
    }
    
    initMaterials() {
        // Create multiple materials for smooth gradient from red to yellow
        this.fireMaterials = [];
        
        // Create 10 different materials for gradual color transition
        for (let i = 0; i < 10; i++) {
            const factor = i / 9; // 0 to 1 (0=red, 1=yellow)
            
            // Realistic interpolation: Red (base) -> Orange (middle) -> Yellow (top)
            let r, g, b, emission_g, emission_b;
            if (factor <= 0.5) {
                // Transition from Red to Orange (first half)
                const t = factor * 2; // 0 to 1
                r = 1.0;
                g = 0.1 + (0.6 * t); // 0.1 -> 0.7
                b = 0.05 + (0.15 * t); // 0.05 -> 0.2
                emission_g = 0.3 + (0.5 * t); // Stronger emission gradually
                emission_b = 0.05 + (0.15 * t);
            } else {
                // Transition from Orange to Yellow (second half)
                const t = (factor - 0.5) * 2; // 0 to 1
                r = 1.0;
                g = 0.7 + (0.25 * t); // 0.7 -> 0.95
                b = 0.2 + (0.35 * t); // 0.2 -> 0.55
                emission_g = 0.8 + (0.2 * t); // Very strong emission in yellow
                emission_b = 0.2 + (0.35 * t);
            }
            
            const material = new CGFappearance(this.scene);
            material.setAmbient(r * 0.8, g * 0.8, b * 0.8, 1);
            material.setDiffuse(r, g * 1.1, b * 1.2, 1);
            material.setSpecular(r * 0.4, g * 0.3, b * 0.1, 1);
            material.setEmission(r * 0.9, emission_g, emission_b, 1); // Strong emission for glow
            material.setShininess(5.0);
            
            this.fireMaterials.push(material);
        }
        
        // Create ember material
        this.emberMaterial = new CGFappearance(this.scene);
        this.emberMaterial.setAmbient(1.0, 0.4, 0.1, 1);
        this.emberMaterial.setDiffuse(1.0, 0.6, 0.2, 1);
        this.emberMaterial.setSpecular(1.0, 0.8, 0.4, 1);
        this.emberMaterial.setEmission(1.0, 0.8, 0.4, 1);
        this.emberMaterial.setShininess(20.0);

        // Smoke material for post-extinguishing effect
        this.smokeMaterial = new CGFappearance(this.scene);
        this.smokeMaterial.setAmbient(0.4, 0.4, 0.4, 0.6);
        this.smokeMaterial.setDiffuse(0.6, 0.6, 0.6, 0.6);
        this.smokeMaterial.setSpecular(0.1, 0.1, 0.1, 0.6);
        this.smokeMaterial.setEmission(0.1, 0.1, 0.1, 0.6);
        this.smokeMaterial.setShininess(5.0);
    }
    
    // FIRE EXTINGUISHING METHODS
    
    /**
     * Register a water hit on this fire
     */
    onWaterHit() {
        if (this.isExtinguished) return false;
        
        this.waterHitCount++;
        console.log(`Fire hit by water! Hits: ${this.waterHitCount}/${this.waterHitsRequired}`);
        
        // Check if enough water hits to extinguish
        if (this.waterHitCount >= this.waterHitsRequired) {
            this.extinguish();
            return true; // Fire was extinguished
        }
        
        return false; // Fire still burning
    }
    
    /**
     * Extinguish the fire completely
     */
    extinguish() {
        if (this.isExtinguished) return;
        
        this.isExtinguished = true;
        this.extinguishStartTime = Date.now();
        this.extinguishProgress = 0;
        
        console.log("🔥➡️💨 Fire extinguished!");
        
        // Optional: Add audio or particle effects here
        this.createExtinguishingEffect();
    }
    
    /**
     * Create visual effect when fire is extinguished
     */
    createExtinguishingEffect() {
        // Create a burst of steam/smoke effect
        // This could be enhanced with a particle system
        console.log("💨 Steam and smoke effects created");
    }
    
    /**
     * Check if fire is completely extinguished and can be removed
     */
    canBeRemoved() {
        if (!this.isExtinguished) return false;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        return timeSinceExtinguished > (this.fadeOutDuration + this.smokeEmissionTime);
    }
    
    /**
     * Get the current visibility factor for extinguishing animation
     */
    getVisibilityFactor() {
        if (!this.isExtinguished) return 1.0;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        const fadeProgress = Math.min(timeSinceExtinguished / this.fadeOutDuration, 1.0);
        
        return 1.0 - fadeProgress; // Fade from 1.0 to 0.0
    }
    
    /**
     * Get the current scale factor for extinguishing animation
     */
    getScaleFactor() {
        if (!this.isExtinguished) return 1.0;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        const fadeProgress = Math.min(timeSinceExtinguished / this.fadeOutDuration, 1.0);
        
        // Scale down during extinguishing with slight randomization
        const baseScale = 1.0 - (fadeProgress * 0.8); // Scale from 1.0 to 0.2
        const randomVariation = Math.sin(this.time * 0.01) * 0.1; // Small oscillation
        
        return Math.max(0.1, baseScale + randomVariation);
    }
    
    /**
     * Check if fire should emit smoke instead of flames
     */
    shouldEmitSmoke() {
        if (!this.isExtinguished) return false;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        return timeSinceExtinguished < this.smokeEmissionTime;
    }
    
    update(deltaTime) {
        this.time += deltaTime * 0.001; // Convert to seconds
        
        // Update extinguishing progress
        if (this.isExtinguished) {
            const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
            this.extinguishProgress = Math.min(timeSinceExtinguished / this.fadeOutDuration, 1.0);
        }
        
        // Only update ember positions if fire is not completely extinguished
        if (!this.isExtinguished || this.shouldEmitSmoke()) {
            // Update ember positions
            for (let ember of this.embers) {
                ember.y += ember.speed * deltaTime * 0.012; // Slightly faster rise
                
                // Adjust maximum height based on extinguishing state
                const maxHeight = this.isExtinguished ? 2.0 : 3.5;
                
                if (ember.y > maxHeight) {
                    ember.y = 0.5;
                    ember.x = (Math.random() - 0.5) * 4.0; // Wider area
                    ember.z = (Math.random() - 0.5) * 4.0; // Wider area
                }
            }
        }
    }
    
    display() {
        // Don't display if completely extinguished and past smoke phase
        if (this.canBeRemoved()) return;
        
        const s = this.scene;
        
        // Save current OpenGL state
        const currentBlendEnabled = s.gl.isEnabled(s.gl.BLEND);
        const currentDepthMask = s.gl.getParameter(s.gl.DEPTH_WRITEMASK);
        const currentCullFace = s.gl.isEnabled(s.gl.CULL_FACE);
        
        // Enable blending for realistic fire effect
        s.gl.enable(s.gl.BLEND);
        s.gl.blendFunc(s.gl.SRC_ALPHA, s.gl.ONE_MINUS_SRC_ALPHA);
        
        // Disable depth writing for transparency effects but keep depth testing
        s.gl.depthMask(false);
        
        // Disable face culling for fire to be visible from all angles
        s.gl.disable(s.gl.CULL_FACE);
        
        s.pushMatrix();
        
        // Apply extinguishing scaling and transparency
        const visibilityFactor = this.getVisibilityFactor();
        const scaleFactor = this.getScaleFactor();
        
        s.scale(scaleFactor, scaleFactor, scaleFactor);
        
        // Draw flames (if not completely extinguished)
        if (visibilityFactor > 0.1) {
            this.drawFlames(visibilityFactor);
        }
        
        // Draw embers/sparks or smoke
        if (this.shouldEmitSmoke()) {
            this.drawSmoke();
        } else if (visibilityFactor > 0.2) {
            this.drawEmbers(visibilityFactor);
        }
        
        s.popMatrix();
        
        // Restore OpenGL state
        s.gl.depthMask(currentDepthMask);
        if (!currentBlendEnabled) {
            s.gl.disable(s.gl.BLEND);
        }
        if (currentCullFace) {
            s.gl.enable(s.gl.CULL_FACE);
        }
    }
    
    drawFlames(visibilityFactor = 1.0) {
        const s = this.scene;
        
        for (let i = 0; i < this.flames.length; i++) {
            const flame = this.flames[i];
            
            // Calculate flickering animation - ENHANCED
            let flicker = Math.sin(this.time * flame.flickerSpeed + flame.phase) * 0.4 + 0.6;
            let heightVariation = Math.sin(this.time * flame.flickerSpeed * 1.8 + flame.phase) * 0.3 + 0.7;
            
            // Apply extinguishing effects
            if (this.isExtinguished) {
                flicker *= visibilityFactor;
                heightVariation *= visibilityFactor;
            }
            
            const currentHeight = flame.maxHeight * flicker * heightVariation * this.intensity;
            const currentRadius = flame.baseRadius * flicker * 0.85; // Slightly tighter radius variation
            
            // Position variation - greater movement and wider distribution
            const heightFactor = flame.baseHeight + 0.1; // 0.1 to 0.7
            const xOffset = Math.sin(this.time * 1.2 + flame.phase) * 0.3 * heightFactor; // Increased movement
            const zOffset = Math.cos(this.time * 0.9 + flame.phase + 1) * 0.3 * heightFactor; // Increased movement
            
            // Wider distribution - larger base radius for spreading
            const distributionRadius = 1.4 - (heightFactor * 0.5); // 1.4 at base, 0.9 at top (wider spread)
            const x = Math.cos(flame.angle) * distributionRadius + xOffset;
            const z = Math.sin(flame.angle) * distributionRadius + zOffset;
            
            s.pushMatrix();
            s.translate(x, flame.baseHeight, z);
            
            // Rotate flames for more variation
            s.rotate(Math.sin(this.time * 0.5 + flame.phase) * 0.2, 0, 1, 0); // Increased rotation
            
            // DYNAMIC GRADIENT BASED ON HEIGHT AND TIME
            // Calculate relative height of this specific flame (0 = base, 1 = maximum top)
            const maxPossibleHeight = 2.2 * this.intensity; // New maximum possible height
            const baseRelativeHeight = (flame.baseHeight + currentHeight * 0.5) / maxPossibleHeight;
            
            // Temporal variation for more dynamic colors - flames oscillate between tones
            const temporalColorShift = Math.sin(this.time * 2.2 + flame.phase) * 0.18; // Increased variation
            let intensityBoost = Math.sin(this.time * 3.2 + flame.phase * 2) * 0.15 + 0.85; // More variation
            
            // Apply extinguishing intensity reduction
            if (this.isExtinguished) {
                intensityBoost *= visibilityFactor;
            }
            
            // Adjusted height with temporal effects
            let adjustedHeight = baseRelativeHeight + temporalColorShift;
            adjustedHeight = Math.max(0, Math.min(1, adjustedHeight)) * intensityBoost;
            
            // Choose gradient material (0-9) based on dynamic height
            const materialIndex = Math.floor(adjustedHeight * 9);
            const clampedIndex = Math.max(0, Math.min(8, materialIndex));
            
            // Apply material with safety check and transparency for extinguishing
            if (this.fireMaterials && this.fireMaterials[clampedIndex]) {
                // Modify material opacity for extinguishing effect
                if (this.isExtinguished && visibilityFactor < 1.0) {
                    // Create a temporary material with reduced opacity
                    const tempMaterial = new CGFappearance(this.scene);
                    const originalMaterial = this.fireMaterials[clampedIndex];
                    
                    // Copy properties but reduce intensity
                    tempMaterial.setAmbient(0.8 * visibilityFactor, 0.4 * visibilityFactor, 0.4 * visibilityFactor, visibilityFactor);
                    tempMaterial.setDiffuse(1.0 * visibilityFactor, 0.6 * visibilityFactor, 0.2 * visibilityFactor, visibilityFactor);
                    tempMaterial.setSpecular(0.4 * visibilityFactor, 0.3 * visibilityFactor, 0.1 * visibilityFactor, visibilityFactor);
                    tempMaterial.setEmission(0.9 * visibilityFactor, 0.6 * visibilityFactor, 0.2 * visibilityFactor, visibilityFactor);
                    tempMaterial.setShininess(5.0);
                    
                    tempMaterial.apply();
                } else {
                    this.fireMaterials[clampedIndex].apply();
                }
            }
            
            // Scale with taper effect - more pronounced for better visibility
            const taperFactor = 1.5 - (heightFactor * 0.9); // 1.5 at base, 0.6 at top (more contrast)
            const heightScale = currentHeight * (0.8 + heightFactor * 0.2); // Better height scaling
            
            s.scale(currentRadius * taperFactor, heightScale, currentRadius * taperFactor);
            
            // Different shapes for better visual variety - ENHANCED
            const shapeVariation = Math.sin(this.time * 0.6 + flame.phase) * 0.15 + 1.0; // More variation
            if (i % 6 === 0) {
                // Tall pointed flames
                s.scale(0.8, 1.2 * shapeVariation, 0.8);
                flame.cone.display();
            } else if (i % 6 === 1) {
                // Very wide at base flames
                s.scale(1.5, 0.7 * shapeVariation, 1.5);
                flame.pyramid.display();
            } else if (i % 6 === 2) {
                // Medium and thin flames
                s.scale(0.7, 1.1 * shapeVariation, 0.7);
                flame.cone.display();
            } else if (i % 6 === 3) {
                // Wide and medium flames
                s.scale(1.3, 0.9 * shapeVariation, 1.3);
                flame.pyramid.display();
            } else if (i % 6 === 4) {
                // Balanced shape flames
                s.scale(1.0, 1.0 * shapeVariation, 1.0);
                flame.cone.display();
            } else {
                // Mixed shape flames
                s.scale(1.1, 0.8 * shapeVariation, 1.1);
                flame.pyramid.display();
            }
            
            s.popMatrix();
        }
    }
    
    drawEmbers(visibilityFactor = 1.0) {
        const s = this.scene;
        
        // Apply ember material with reduced intensity for extinguishing
        if (this.emberMaterial) {
            if (this.isExtinguished && visibilityFactor < 1.0) {
                // Create temporary material with reduced opacity
                const tempMaterial = new CGFappearance(this.scene);
                tempMaterial.setAmbient(1.0 * visibilityFactor, 0.4 * visibilityFactor, 0.1 * visibilityFactor, visibilityFactor);
                tempMaterial.setDiffuse(1.0 * visibilityFactor, 0.6 * visibilityFactor, 0.2 * visibilityFactor, visibilityFactor);
                tempMaterial.setSpecular(1.0 * visibilityFactor, 0.8 * visibilityFactor, 0.4 * visibilityFactor, visibilityFactor);
                tempMaterial.setEmission(1.0 * visibilityFactor, 0.8 * visibilityFactor, 0.4 * visibilityFactor, visibilityFactor);
                tempMaterial.setShininess(20.0);
                tempMaterial.apply();
            } else {
                this.emberMaterial.apply();
            }
        }
        
        for (let ember of this.embers) {
            s.pushMatrix();
            s.translate(ember.x, ember.y, ember.z);
            s.scale(ember.scale * visibilityFactor, ember.scale * 2.5 * visibilityFactor, ember.scale * visibilityFactor); // Taller embers
            
            // Add some rotation for variety
            s.rotate(this.time * ember.speed + ember.phase, 1, 1, 0);
            
            // Add pulsing effect
            const pulse = Math.sin(this.time * 4.0 + ember.phase) * 0.3 + 1.0;
            s.scale(pulse * visibilityFactor, pulse * visibilityFactor, pulse * visibilityFactor);
            
            ember.cylinder.display();
            s.popMatrix();
        }
    }
    
    drawSmoke() {
        const s = this.scene;
        
        // Apply smoke material
        if (this.smokeMaterial) {
            this.smokeMaterial.apply();
        }
        
        // Draw simplified smoke effect using existing ember system
        for (let i = 0; i < Math.min(this.embers.length, 8); i++) {
            const ember = this.embers[i];
            
            s.pushMatrix();
            s.translate(ember.x * 0.5, ember.y + 1, ember.z * 0.5); // Smaller spread, higher position
            
            // Larger, slower moving smoke particles
            const smokeScale = ember.scale * 3; // Bigger than embers
            s.scale(smokeScale, smokeScale * 4, smokeScale); // Taller smoke particles
            
            // Slower rotation for smoke
            s.rotate(this.time * ember.speed * 0.3 + ember.phase, 1, 1, 0);
            
            // Gentle pulsing for smoke
            const pulse = Math.sin(this.time * 2.0 + ember.phase) * 0.2 + 1.0;
            s.scale(pulse, pulse, pulse);
            
            ember.cylinder.display();
            s.popMatrix();
        }
    }
    
    setIntensity(intensity) {
        this.intensity = Math.max(0.1, Math.min(3.0, intensity)); // Increased max intensity to 3.0
    }
}
