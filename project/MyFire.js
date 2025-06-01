import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCone } from './MyCone.js';
import { MyPyramid } from './MyPyramid.js';
import { MyCylinder } from './MyCylinder.js';

export class MyFire extends CGFobject {
    constructor(scene, intensity = 1.0) {
        super(scene);
        this.intensity = intensity;
        this.time = 0;
        
        // CONTINUOUS WATER EFFECT SYSTEM
        this.isExtinguished = false;        // Fire extinguishing state
        this.extinguishProgress = 0;        // Extinguishing animation progress (0-1)
        this.extinguishSpeed = 0.02;        // Speed of extinguishing animation
        this.fadeOutDuration = 2000;        // Duration of fade-out in milliseconds
        this.extinguishStartTime = 0;       // When extinguishing started
        this.smokeEmissionTime = 1000;      // Duration of smoke emission after extinguishing
        
        // CONTINUOUS INTENSITY REDUCTION SYSTEM WITH DELAY
        this.baseIntensity = intensity;     // Original base intensity (doesn't change)
        this.currentVisualIntensity = intensity; // Current visual intensity (changes with water)
        this.waterReductionRate = 0.5;      // How fast water reduces intensity (per second) - slightly faster
        this.recoveryRate = 0.05;           // How fast fire recovers when water stops (per second) - slower
        this.minIntensity = 0.1;            // Minimum intensity before extinguishing
        
        // WATER DELAY SYSTEM
        this.waterDelayDuration = 1000;     // Delay before water starts affecting fire (1 second)
        this.isWaterDropping = false;       // Current water dropping state
        this.waterStartTime = 0;            // When water started dropping
        this.hasWaterDelayPassed = false;   // Whether the delay period has passed
        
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
    
    // CONTINUOUS WATER EFFECT METHODS
    
    /**
     * Get the current visual intensity (used by scene to check for integer reductions)
     */
    getCurrentVisualIntensity() {
        return this.currentVisualIntensity;
    }
    
    /**
     * Update the continuous intensity based on water dropping state with delay
     */
    updateIntensityFromWater(deltaTime, isWaterDropping) {
        if (this.isExtinguished) return;
        
        const deltaSeconds = deltaTime * 0.001; // Convert to seconds
        
        // Handle water dropping state changes
        if (isWaterDropping && !this.isWaterDropping) {
            // Water just started dropping
            this.isWaterDropping = true;
            this.waterStartTime = Date.now();
            this.hasWaterDelayPassed = false;
            console.log("💧 Water started dropping - delay period begins");
        } else if (!isWaterDropping && this.isWaterDropping) {
            // Water just stopped dropping
            this.isWaterDropping = false;
            this.hasWaterDelayPassed = false;
            console.log("💧 Water stopped dropping - effects halted");
        }
        
        // Update delay status
        if (this.isWaterDropping && !this.hasWaterDelayPassed) {
            const elapsedTime = Date.now() - this.waterStartTime;
            if (elapsedTime >= this.waterDelayDuration) {
                this.hasWaterDelayPassed = true;
                console.log("🔥💧 Water delay passed - fire reduction begins!");
            }
        }
        
        // Apply effects based on current state
        if (this.isWaterDropping && this.hasWaterDelayPassed) {
            // Water is dropping and delay has passed - reduce intensity
            this.currentVisualIntensity -= this.waterReductionRate * deltaSeconds;
            this.currentVisualIntensity = Math.max(this.minIntensity, this.currentVisualIntensity);
            
            // If intensity gets too low, it stays low (doesn't recover immediately)
            if (this.currentVisualIntensity <= this.minIntensity) {
                this.currentVisualIntensity = 0;
            }
        } else if (!this.isWaterDropping) {
            // Water stopped - very slow recovery (fire tries to grow back)
            if (this.currentVisualIntensity > 0 && this.currentVisualIntensity < this.baseIntensity) {
                this.currentVisualIntensity += this.recoveryRate * deltaSeconds;
                this.currentVisualIntensity = Math.min(this.baseIntensity, this.currentVisualIntensity);
            }
        }
        // If water is dropping but delay hasn't passed, no intensity change occurs
    }
    
    // FIRE EXTINGUISHING METHODS
    
    /**
     * Extinguish the fire completely (called from scene when intensity reaches 0)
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
    
    update(deltaTime, isWaterDropping = false) {
        this.time += deltaTime * 0.001; // Convert to seconds
        
        // Update continuous intensity based on water dropping state
        this.updateIntensityFromWater(deltaTime, isWaterDropping);
        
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
                
                // Adjust maximum height based on extinguishing state and current intensity
                let maxHeight = this.isExtinguished ? 2.0 : 3.5;
                maxHeight *= (this.currentVisualIntensity / this.baseIntensity);
                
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
        
        // Draw water delay effect (steaming/sizzling during delay period)
        if (this.isWaterDropping && !this.hasWaterDelayPassed) {
            this.drawWaterDelayEffect();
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
            
            // Use current visual intensity (affected by water)
            const effectiveIntensity = this.currentVisualIntensity;
            
            const currentHeight = flame.maxHeight * flicker * heightVariation * effectiveIntensity;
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
            const maxPossibleHeight = 2.2 * effectiveIntensity; // Use effective intensity
            const baseRelativeHeight = (flame.baseHeight + currentHeight * 0.5) / maxPossibleHeight;
            
            // Temporal variation for more dynamic colors - flames oscillate between tones
            const temporalColorShift = Math.sin(this.time * 2.2 + flame.phase) * 0.18; // Increased variation
            let intensityBoost = Math.sin(this.time * 3.2 + flame.phase * 2) * 0.15 + 0.85; // More variation
            
            // Apply water effect reduction to color intensity
            const waterEffectMultiplier = effectiveIntensity / this.baseIntensity;
            intensityBoost *= waterEffectMultiplier;
            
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
            
            // Apply material with safety check and transparency for effects
            if (this.fireMaterials && this.fireMaterials[clampedIndex]) {
                // Modify material opacity for various effects
                const reductionFactor = Math.min(visibilityFactor, waterEffectMultiplier);
                
                if (reductionFactor < 1.0) {
                    // Create a temporary material with reduced opacity
                    const tempMaterial = new CGFappearance(this.scene);
                    
                    // Copy properties but reduce intensity
                    tempMaterial.setAmbient(0.8 * reductionFactor, 0.4 * reductionFactor, 0.4 * reductionFactor, reductionFactor);
                    tempMaterial.setDiffuse(1.0 * reductionFactor, 0.6 * reductionFactor, 0.2 * reductionFactor, reductionFactor);
                    tempMaterial.setSpecular(0.4 * reductionFactor, 0.3 * reductionFactor, 0.1 * reductionFactor, reductionFactor);
                    tempMaterial.setEmission(0.9 * reductionFactor, 0.6 * reductionFactor, 0.2 * reductionFactor, reductionFactor);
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
        
        // Calculate combined visual factor (water effect + extinguishing)
        const waterEffectMultiplier = this.currentVisualIntensity / this.baseIntensity;
        let combinedFactor = Math.min(visibilityFactor, waterEffectMultiplier);
        
        // Apply ember material with reduced intensity for effects
        if (this.emberMaterial) {
            if (combinedFactor < 1.0) {
                // Create temporary material with reduced opacity
                const tempMaterial = new CGFappearance(this.scene);
                tempMaterial.setAmbient(1.0 * combinedFactor, 0.4 * combinedFactor, 0.1 * combinedFactor, combinedFactor);
                tempMaterial.setDiffuse(1.0 * combinedFactor, 0.6 * combinedFactor, 0.2 * combinedFactor, combinedFactor);
                tempMaterial.setSpecular(1.0 * combinedFactor, 0.8 * combinedFactor, 0.4 * combinedFactor, combinedFactor);
                tempMaterial.setEmission(1.0 * combinedFactor, 0.8 * combinedFactor, 0.4 * combinedFactor, combinedFactor);
                tempMaterial.setShininess(20.0);
                tempMaterial.apply();
            } else {
                this.emberMaterial.apply();
            }
        }
        
        for (let ember of this.embers) {
            s.pushMatrix();
            s.translate(ember.x, ember.y, ember.z);
            s.scale(ember.scale * combinedFactor, ember.scale * 2.5 * combinedFactor, ember.scale * combinedFactor); // Taller embers
            
            // Add some rotation for variety
            s.rotate(this.time * ember.speed + ember.phase, 1, 1, 0);
            
            // Add pulsing effect
            const pulse = Math.sin(this.time * 4.0 + ember.phase) * 0.3 + 1.0;
            s.scale(pulse * combinedFactor, pulse * combinedFactor, pulse * combinedFactor);
            
            ember.cylinder.display();
            s.popMatrix();
        }
    }
    
    drawWaterDelayEffect() {
        const s = this.scene;
        
        // Calculate delay progress (0 to 1)
        const elapsedTime = Date.now() - this.waterStartTime;
        const delayProgress = Math.min(elapsedTime / this.waterDelayDuration, 1.0);
        
        // Create steam effect during delay period
        if (this.smokeMaterial) {
            this.smokeMaterial.apply();
        }
        
        // Draw small steam puffs to indicate water is hitting the fire
        const numSteamPuffs = 4;
        for (let i = 0; i < numSteamPuffs; i++) {
            const angle = (Math.PI * 2 * i) / numSteamPuffs;
            const radius = 0.5 + Math.random() * 0.3;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = 0.2 + Math.random() * 0.5;
            
            s.pushMatrix();
            s.translate(x, y, z);
            
            // Pulsing effect to show water impact
            const pulse = Math.sin(this.time * 8 + i) * 0.3 + 0.7;
            const steamScale = 0.1 * pulse * delayProgress; // Grow as delay progresses
            s.scale(steamScale, steamScale * 2, steamScale);
            
            // Slight rotation
            s.rotate(this.time * 2 + i, 1, 1, 0);
            
            // Use ember cylinders for steam effect
            if (this.embers[i] && this.embers[i].cylinder) {
                this.embers[i].cylinder.display();
            }
            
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
        this.baseIntensity = Math.max(0.1, Math.min(3.0, intensity));
        this.currentVisualIntensity = this.baseIntensity; // Reset visual intensity
    }
}