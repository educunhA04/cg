import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCone } from './MyCone.js';
import { MyPyramid } from './MyPyramid.js';
import { MyCylinder } from './MyCylinder.js';

export class MyFire extends CGFobject {
    constructor(scene, intensity = 1.0) {
        super(scene);
        this.intensity = intensity;
        this.time = 0;
        
        // REALISTIC GRADIENT SYSTEM:
        // - Each flame has color based on its individual height
        // - Red at base -> Orange in middle -> Yellow at top
        // - Temporal variations for dynamic effect
        // - 10 different materials for smooth transition
        // 
        // ENHANCED FIRE DIMENSIONS:
        // - Maximum flame height: 2.2 units (increased for better visibility)
        // - Maximum ember height: 3.5 units (increased)
        // - Minimum flame height: 1.0 units (increased from 0.8)
        // - Better contrast and more visible fires
        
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
    }
    
    update(deltaTime) {
        this.time += deltaTime * 0.001; // Convert to seconds
        
        // Update ember positions
        for (let ember of this.embers) {
            ember.y += ember.speed * deltaTime * 0.012; // Slightly faster rise
            if (ember.y > 3.5) { // Maximum height adjusted to match new fire height
                ember.y = 0.5;
                ember.x = (Math.random() - 0.5) * 4.0; // Wider area
                ember.z = (Math.random() - 0.5) * 4.0; // Wider area
            }
        }
    }
    
    display() {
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
        
        // Draw main flames
        this.drawFlames();
        
        // Draw embers/sparks
        this.drawEmbers();
        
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
    
    drawFlames() {
        const s = this.scene;
        
        for (let i = 0; i < this.flames.length; i++) {
            const flame = this.flames[i];
            
            // Calculate flickering animation - ENHANCED
            const flicker = Math.sin(this.time * flame.flickerSpeed + flame.phase) * 0.4 + 0.6;
            const heightVariation = Math.sin(this.time * flame.flickerSpeed * 1.8 + flame.phase) * 0.3 + 0.7;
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
            const intensityBoost = Math.sin(this.time * 3.2 + flame.phase * 2) * 0.15 + 0.85; // More variation
            
            // Adjusted height with temporal effects
            let adjustedHeight = baseRelativeHeight + temporalColorShift;
            adjustedHeight = Math.max(0, Math.min(1, adjustedHeight)) * intensityBoost;
            
            // Choose gradient material (0-9) based on dynamic height
            const materialIndex = Math.floor(adjustedHeight * 9);
            const clampedIndex = Math.max(0, Math.min(8, materialIndex));
            
            // Apply material with safety check
            if (this.fireMaterials && this.fireMaterials[clampedIndex]) {
                this.fireMaterials[clampedIndex].apply();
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
    
    drawEmbers() {
        const s = this.scene;
        
        // Apply ember material
        if (this.emberMaterial) {
            this.emberMaterial.apply();
        }
        
        for (let ember of this.embers) {
            s.pushMatrix();
            s.translate(ember.x, ember.y, ember.z);
            s.scale(ember.scale, ember.scale * 2.5, ember.scale); // Taller embers
            
            // Add some rotation for variety
            s.rotate(this.time * ember.speed + ember.phase, 1, 1, 0);
            
            // Add pulsing effect
            const pulse = Math.sin(this.time * 4.0 + ember.phase) * 0.3 + 1.0;
            s.scale(pulse, pulse, pulse);
            
            ember.cylinder.display();
            s.popMatrix();
        }
    }
    
    setIntensity(intensity) {
        this.intensity = Math.max(0.1, Math.min(3.0, intensity)); // Increased max intensity to 3.0
    }
}
