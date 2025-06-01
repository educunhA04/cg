import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCone } from './MyCone.js';
import { MyPyramid } from './MyPyramid.js';
import { MyCylinder } from './MyCylinder.js';

/**
 * MyFire - Represents a realistic fire with extinguishing system
 * Features:
 * - Multi-layered flame rendering with gradient colors
 * - Continuous water effect system with visual intensity reduction
 * - Water delay system (water takes time to affect fire)
 * - Complete extinguishing animation with smoke effects
 * - Particle system for embers and sparks
 * - Steam effects during water application
 */
export class MyFire extends CGFobject {
    constructor(scene, intensity = 2.0) {
        super(scene);
        this.intensity = intensity;
        this.time = 0;
        
        // Fire extinguishing state management
        this.isExtinguished = false;        // Fire extinguishing state
        this.extinguishProgress = 0;        // Extinguishing animation progress (0-1)
        this.extinguishSpeed = 0.02;        // Speed of extinguishing animation
        this.fadeOutDuration = 2000;        // Duration of fade-out in milliseconds
        this.extinguishStartTime = 0;       // When extinguishing started
        this.smokeEmissionTime = 1000;      // Duration of smoke emission after extinguishing
        
        // Continuous intensity reduction system with realistic delay
        this.baseIntensity = intensity;     // Original base intensity (constant)
        this.currentVisualIntensity = intensity; // Current visual intensity (affected by water)
        this.waterReductionRate = 0.5;      // Rate of intensity reduction from water (per second)
        this.recoveryRate = 0.05;           // Rate of recovery when water stops (per second)
        this.minIntensity = 0.1;            // Minimum intensity before extinguishing
        
        // Water delay system - realistic water application time
        this.waterDelayDuration = 1000;     // Delay before water affects fire (1 second)
        this.isWaterDropping = false;       // Current water dropping state
        this.waterStartTime = 0;            // When water started dropping
        this.hasWaterDelayPassed = false;   // Whether the delay period has passed
        
        // Initialize flame components for realistic multi-layer fire
        this.flames = [];
        this.numFlames = 18; // Multiple flames for density and realism
        
        // Create flame layers with natural conic shape and height variation
        for (let i = 0; i < this.numFlames; i++) {
            const heightLayer = i / this.numFlames; // 0 to 1
            const baseRadius = 2.0 - (heightLayer * 1.3); // Tapering from 2.0 to 0.7
            const height = 1.0 + heightLayer * 1.2; // Height from 1.0 to 2.2
            
            this.flames.push({
                cone: new MyCone(scene, 8, 1),
                pyramid: new MyPyramid(scene, 6, 1),
                baseHeight: heightLayer * 0.6,
                maxHeight: height,
                baseRadius: baseRadius,
                angle: (Math.PI * 2 * i) / this.numFlames + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                flickerSpeed: 0.5 + Math.random() * 0.7
            });
        }
        
        // Initialize ember/spark system
        this.embers = [];
        this.numEmbers = 18;
        for (let i = 0; i < this.numEmbers; i++) {
            this.embers.push({
                cylinder: new MyCylinder(scene, 4, 1),
                x: (Math.random() - 0.5) * 4.0, // Horizontal spread
                y: Math.random() * 3.0 + 0.5,   // Vertical position
                z: (Math.random() - 0.5) * 4.0, // Depth spread
                scale: 0.015 + Math.random() * 0.025,
                phase: Math.random() * Math.PI * 2,
                speed: 0.25 + Math.random() * 0.45
            });
        }
        
        this.initMaterials();
    }
    
    /**
     * Initialize materials for different fire components
     * Creates gradient materials from red to yellow for realistic fire colors
     */
    initMaterials() {
        // Create gradient materials for realistic fire color transition
        this.fireMaterials = [];
        
        // Generate 10 materials for smooth color gradient (red -> orange -> yellow)
        for (let i = 0; i < 10; i++) {
            const factor = i / 9; // Interpolation factor (0 to 1)
            
            let r, g, b, emission_g, emission_b;
            if (factor <= 0.5) {
                // First half: Red to Orange transition
                const t = factor * 2;
                r = 1.0;
                g = 0.1 + (0.6 * t);
                b = 0.05 + (0.15 * t);
                emission_g = 0.3 + (0.5 * t);
                emission_b = 0.05 + (0.15 * t);
            } else {
                // Second half: Orange to Yellow transition
                const t = (factor - 0.5) * 2;
                r = 1.0;
                g = 0.7 + (0.25 * t);
                b = 0.2 + (0.35 * t);
                emission_g = 0.8 + (0.2 * t);
                emission_b = 0.2 + (0.35 * t);
            }
            
            const material = new CGFappearance(this.scene);
            material.setAmbient(r * 0.8, g * 0.8, b * 0.8, 1);
            material.setDiffuse(r, g * 1.1, b * 1.2, 1);
            material.setSpecular(r * 0.4, g * 0.3, b * 0.1, 1);
            material.setEmission(r * 0.9, emission_g, emission_b, 1);
            material.setShininess(5.0);
            
            this.fireMaterials.push(material);
        }
        
        // Ember material for sparks and flying particles
        this.emberMaterial = new CGFappearance(this.scene);
        this.emberMaterial.setAmbient(1.0, 0.4, 0.1, 1);
        this.emberMaterial.setDiffuse(1.0, 0.6, 0.2, 1);
        this.emberMaterial.setSpecular(1.0, 0.8, 0.4, 1);
        this.emberMaterial.setEmission(1.0, 0.8, 0.4, 1);
        this.emberMaterial.setShininess(20.0);

        // Smoke material for post-extinguishing effects
        this.smokeMaterial = new CGFappearance(this.scene);
        this.smokeMaterial.setAmbient(0.4, 0.4, 0.4, 0.6);
        this.smokeMaterial.setDiffuse(0.6, 0.6, 0.6, 0.6);
        this.smokeMaterial.setSpecular(0.1, 0.1, 0.1, 0.6);
        this.smokeMaterial.setEmission(0.1, 0.1, 0.1, 0.6);
        this.smokeMaterial.setShininess(5.0);
    }
    
    /**
     * Get the current visual intensity for external systems
     * @returns {number} Current visual intensity value
     */
    getCurrentVisualIntensity() {
        return this.currentVisualIntensity;
    }
    
    /**
     * Update fire intensity based on water application with realistic delay
     * @param {number} deltaTime - Time elapsed since last update (milliseconds)
     * @param {boolean} isWaterDropping - Whether water is currently being applied
     */
    updateIntensityFromWater(deltaTime, isWaterDropping) {
        if (this.isExtinguished) return;
        
        const deltaSeconds = deltaTime * 0.001; // Convert to seconds
        
        // Handle water application state changes
        if (isWaterDropping && !this.isWaterDropping) {
            // Water application just started
            this.isWaterDropping = true;
            this.waterStartTime = Date.now();
            this.hasWaterDelayPassed = false;
        } else if (!isWaterDropping && this.isWaterDropping) {
            // Water application stopped
            this.isWaterDropping = false;
            this.hasWaterDelayPassed = false;
        }
        
        // Check if water delay period has passed
        if (this.isWaterDropping && !this.hasWaterDelayPassed) {
            const elapsedTime = Date.now() - this.waterStartTime;
            if (elapsedTime >= this.waterDelayDuration) {
                this.hasWaterDelayPassed = true;
            }
        }
        
        // Apply water effects based on current state
        if (this.isWaterDropping && this.hasWaterDelayPassed) {
            // Water is active and delay has passed - reduce fire intensity
            this.currentVisualIntensity -= this.waterReductionRate * deltaSeconds;
            this.currentVisualIntensity = Math.max(this.minIntensity, this.currentVisualIntensity);
            
            // Fire is nearly extinguished
            if (this.currentVisualIntensity <= this.minIntensity) {
                this.currentVisualIntensity = 0;
            }
        } else if (!this.isWaterDropping) {
            // No water - fire slowly recovers
            if (this.currentVisualIntensity > 0 && this.currentVisualIntensity < this.baseIntensity) {
                this.currentVisualIntensity += this.recoveryRate * deltaSeconds;
                this.currentVisualIntensity = Math.min(this.baseIntensity, this.currentVisualIntensity);
            }
        }
        // If water is dropping but delay hasn't passed, no intensity change occurs
    }
    
    /**
     * Completely extinguish the fire (called when intensity reaches 0)
     */
    extinguish() {
        if (this.isExtinguished) return;
        
        this.isExtinguished = true;
        this.extinguishStartTime = Date.now();
        this.extinguishProgress = 0;
        
        this.createExtinguishingEffect();
    }
    
    /**
     * Create visual effects when fire is extinguished
     * Could be extended with particle systems or sound effects
     */
    createExtinguishingEffect() {
        // Steam and smoke burst effect placeholder
        // This method can be extended with advanced particle systems
    }
    
    /**
     * Check if fire can be completely removed from scene
     * @returns {boolean} True if fire has finished all animations
     */
    canBeRemoved() {
        if (!this.isExtinguished) return false;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        return timeSinceExtinguished > (this.fadeOutDuration + this.smokeEmissionTime);
    }
    
    /**
     * Get current visibility factor for fade-out animation
     * @returns {number} Visibility factor from 1.0 (visible) to 0.0 (invisible)
     */
    getVisibilityFactor() {
        if (!this.isExtinguished) return 1.0;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        const fadeProgress = Math.min(timeSinceExtinguished / this.fadeOutDuration, 1.0);
        
        return 1.0 - fadeProgress;
    }
    
    /**
     * Get current scale factor for extinguishing animation
     * @returns {number} Scale factor for shrinking effect during extinguishing
     */
    getScaleFactor() {
        if (!this.isExtinguished) return 1.0;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        const fadeProgress = Math.min(timeSinceExtinguished / this.fadeOutDuration, 1.0);
        
        // Scale down with slight oscillation for realistic effect
        const baseScale = 1.0 - (fadeProgress * 0.8);
        const randomVariation = Math.sin(this.time * 0.01) * 0.1;
        
        return Math.max(0.1, baseScale + randomVariation);
    }
    
    /**
     * Check if fire should emit smoke instead of flames
     * @returns {boolean} True if in smoke emission phase
     */
    shouldEmitSmoke() {
        if (!this.isExtinguished) return false;
        
        const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
        return timeSinceExtinguished < this.smokeEmissionTime;
    }
    
    /**
     * Update fire animation and state
     * @param {number} deltaTime - Time elapsed since last update (milliseconds)
     * @param {boolean} isWaterDropping - Whether water is being applied
     */
    update(deltaTime, isWaterDropping = false) {
        this.time += deltaTime * 0.001; // Convert to seconds
        
        // Update water effects on fire intensity
        this.updateIntensityFromWater(deltaTime, isWaterDropping);
        
        // Update extinguishing animation progress
        if (this.isExtinguished) {
            const timeSinceExtinguished = Date.now() - this.extinguishStartTime;
            this.extinguishProgress = Math.min(timeSinceExtinguished / this.fadeOutDuration, 1.0);
        }
        
        // Update ember positions (only if not completely extinguished)
        if (!this.isExtinguished || this.shouldEmitSmoke()) {
            for (let ember of this.embers) {
                ember.y += ember.speed * deltaTime * 0.012;
                
                // Adjust maximum height based on fire state and intensity
                let maxHeight = this.isExtinguished ? 2.0 : 3.5;
                maxHeight *= (this.currentVisualIntensity / this.baseIntensity);
                
                // Reset ember position when it goes too high
                if (ember.y > maxHeight) {
                    ember.y = 0.5;
                    ember.x = (Math.random() - 0.5) * 4.0;
                    ember.z = (Math.random() - 0.5) * 4.0;
                }
            }
        }
    }
    
    /**
     * Main display method for the fire
     */
    display() {
        // Don't display if completely extinguished and past all effects
        if (this.canBeRemoved()) return;
        
        const s = this.scene;
        
        // Store current OpenGL state for restoration
        const currentBlendEnabled = s.gl.isEnabled(s.gl.BLEND);
        const currentDepthMask = s.gl.getParameter(s.gl.DEPTH_WRITEMASK);
        const currentCullFace = s.gl.isEnabled(s.gl.CULL_FACE);
        
        // Setup rendering for transparency and realistic fire effects
        s.gl.enable(s.gl.BLEND);
        s.gl.blendFunc(s.gl.SRC_ALPHA, s.gl.ONE_MINUS_SRC_ALPHA);
        s.gl.depthMask(false); // Disable depth writing for transparency
        s.gl.disable(s.gl.CULL_FACE); // Visible from all angles
        
        s.pushMatrix();
        
        // Apply extinguishing effects
        const visibilityFactor = this.getVisibilityFactor();
        const scaleFactor = this.getScaleFactor();
        
        s.scale(scaleFactor, scaleFactor, scaleFactor);
        
        // Draw flames if still visible
        if (visibilityFactor > 0.1) {
            this.drawFlames(visibilityFactor);
        }
        
        // Draw water delay effects (sizzling/steaming)
        if (this.isWaterDropping && !this.hasWaterDelayPassed) {
            this.drawWaterDelayEffect();
        }
        
        // Draw smoke or embers based on fire state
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
    
    /**
     * Draw realistic multi-layer flames with gradient colors
     * @param {number} visibilityFactor - Opacity factor for fading effects
     */
    drawFlames(visibilityFactor = 1.0) {
        const s = this.scene;
        
        for (let i = 0; i < this.flames.length; i++) {
            const flame = this.flames[i];
            
            // Calculate dynamic flickering animation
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
            const currentRadius = flame.baseRadius * flicker * 0.85;
            
            // Calculate flame position with realistic movement
            const heightFactor = flame.baseHeight + 0.1;
            const xOffset = Math.sin(this.time * 1.2 + flame.phase) * 0.3 * heightFactor;
            const zOffset = Math.cos(this.time * 0.9 + flame.phase + 1) * 0.3 * heightFactor;
            
            // Position flames in realistic distribution
            const distributionRadius = 1.4 - (heightFactor * 0.5);
            const x = Math.cos(flame.angle) * distributionRadius + xOffset;
            const z = Math.sin(flame.angle) * distributionRadius + zOffset;
            
            s.pushMatrix();
            s.translate(x, flame.baseHeight, z);
            
            // Add rotation for variation
            s.rotate(Math.sin(this.time * 0.5 + flame.phase) * 0.2, 0, 1, 0);
            
            // Calculate dynamic color based on height and temporal effects
            const maxPossibleHeight = 2.2 * effectiveIntensity;
            const baseRelativeHeight = (flame.baseHeight + currentHeight * 0.5) / maxPossibleHeight;
            
            // Temporal color variation for dynamic flames
            const temporalColorShift = Math.sin(this.time * 2.2 + flame.phase) * 0.18;
            let intensityBoost = Math.sin(this.time * 3.2 + flame.phase * 2) * 0.15 + 0.85;
            
            // Apply water and extinguishing effects to color
            const waterEffectMultiplier = effectiveIntensity / this.baseIntensity;
            intensityBoost *= waterEffectMultiplier;
            
            if (this.isExtinguished) {
                intensityBoost *= visibilityFactor;
            }
            
            // Calculate final color intensity
            let adjustedHeight = baseRelativeHeight + temporalColorShift;
            adjustedHeight = Math.max(0, Math.min(1, adjustedHeight)) * intensityBoost;
            
            // Select appropriate gradient material
            const materialIndex = Math.floor(adjustedHeight * 9);
            const clampedIndex = Math.max(0, Math.min(8, materialIndex));
            
            // Apply material with dynamic opacity
            if (this.fireMaterials && this.fireMaterials[clampedIndex]) {
                const reductionFactor = Math.min(visibilityFactor, waterEffectMultiplier);
                
                if (reductionFactor < 1.0) {
                    // Create temporary material with reduced intensity
                    const tempMaterial = new CGFappearance(this.scene);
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
            
            // Apply scaling with realistic tapering
            const taperFactor = 1.5 - (heightFactor * 0.9);
            const heightScale = currentHeight * (0.8 + heightFactor * 0.2);
            
            s.scale(currentRadius * taperFactor, heightScale, currentRadius * taperFactor);
            
            // Use different shapes for visual variety
            const shapeVariation = Math.sin(this.time * 0.6 + flame.phase) * 0.15 + 1.0;
            if (i % 6 === 0) {
                s.scale(0.8, 1.2 * shapeVariation, 0.8);
                flame.cone.display();
            } else if (i % 6 === 1) {
                s.scale(1.5, 0.7 * shapeVariation, 1.5);
                flame.pyramid.display();
            } else if (i % 6 === 2) {
                s.scale(0.7, 1.1 * shapeVariation, 0.7);
                flame.cone.display();
            } else if (i % 6 === 3) {
                s.scale(1.3, 0.9 * shapeVariation, 1.3);
                flame.pyramid.display();
            } else if (i % 6 === 4) {
                s.scale(1.0, 1.0 * shapeVariation, 1.0);
                flame.cone.display();
            } else {
                s.scale(1.1, 0.8 * shapeVariation, 1.1);
                flame.pyramid.display();
            }
            
            s.popMatrix();
        }
    }
    
    /**
     * Draw floating embers and sparks
     * @param {number} visibilityFactor - Opacity factor for fading effects
     */
    drawEmbers(visibilityFactor = 1.0) {
        const s = this.scene;
        
        // Calculate combined effect factor (water + extinguishing)
        const waterEffectMultiplier = this.currentVisualIntensity / this.baseIntensity;
        let combinedFactor = Math.min(visibilityFactor, waterEffectMultiplier);
        
        // Apply ember material with dynamic intensity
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
        
        // Render each ember
        for (let ember of this.embers) {
            s.pushMatrix();
            s.translate(ember.x, ember.y, ember.z);
            s.scale(ember.scale * combinedFactor, ember.scale * 2.5 * combinedFactor, ember.scale * combinedFactor);
            
            // Add rotation for variety
            s.rotate(this.time * ember.speed + ember.phase, 1, 1, 0);
            
            // Add pulsing effect
            const pulse = Math.sin(this.time * 4.0 + ember.phase) * 0.3 + 1.0;
            s.scale(pulse * combinedFactor, pulse * combinedFactor, pulse * combinedFactor);
            
            ember.cylinder.display();
            s.popMatrix();
        }
    }
    
    /**
     * Draw steam effect during water delay period
     */
    drawWaterDelayEffect() {
        const s = this.scene;
        
        // Calculate delay progress
        const elapsedTime = Date.now() - this.waterStartTime;
        const delayProgress = Math.min(elapsedTime / this.waterDelayDuration, 1.0);
        
        // Apply smoke material for steam effect
        if (this.smokeMaterial) {
            this.smokeMaterial.apply();
        }
        
        // Draw steam puffs to indicate water impact
        const numSteamPuffs = 4;
        for (let i = 0; i < numSteamPuffs; i++) {
            const angle = (Math.PI * 2 * i) / numSteamPuffs;
            const radius = 0.5 + Math.random() * 0.3;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = 0.2 + Math.random() * 0.5;
            
            s.pushMatrix();
            s.translate(x, y, z);
            
            // Pulsing effect showing water impact
            const pulse = Math.sin(this.time * 8 + i) * 0.3 + 0.7;
            const steamScale = 0.1 * pulse * delayProgress;
            s.scale(steamScale, steamScale * 2, steamScale);
            
            s.rotate(this.time * 2 + i, 1, 1, 0);
            
            // Use cylinder for steam visualization
            if (this.embers[i] && this.embers[i].cylinder) {
                this.embers[i].cylinder.display();
            }
            
            s.popMatrix();
        }
    }
    
    /**
     * Draw smoke effect after fire extinguishing
     */
    drawSmoke() {
        const s = this.scene;
        
        // Apply smoke material
        if (this.smokeMaterial) {
            this.smokeMaterial.apply();
        }
        
        // Draw simplified smoke using ember system
        for (let i = 0; i < Math.min(this.embers.length, 8); i++) {
            const ember = this.embers[i];
            
            s.pushMatrix();
            s.translate(ember.x * 0.5, ember.y + 1, ember.z * 0.5); // Smaller spread, higher position
            
            // Larger, slower moving smoke particles
            const smokeScale = ember.scale * 3;
            s.scale(smokeScale, smokeScale * 4, smokeScale);
            
            // Slower rotation for smoke
            s.rotate(this.time * ember.speed * 0.3 + ember.phase, 1, 1, 0);
            
            // Gentle pulsing for smoke movement
            const pulse = Math.sin(this.time * 2.0 + ember.phase) * 0.2 + 1.0;
            s.scale(pulse, pulse, pulse);
            
            ember.cylinder.display();
            s.popMatrix();
        }
    }
    
    /**
     * Set the base intensity of the fire
     * @param {number} intensity - New intensity value (clamped between 0.1 and 3.0)
     */
    setIntensity(intensity) {
        this.baseIntensity = Math.max(0.1, Math.min(3.0, intensity));
        this.currentVisualIntensity = this.baseIntensity; // Reset visual intensity
    }
}