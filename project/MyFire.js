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
        // LOWER FIRE DIMENSIONS:
        // - Maximum flame height: 1.8 units (adjusted from 1.5)
        // - Maximum ember height: 3.0 units (adjusted from 2.5)
        // - Minimum flame height: 0.8 units (increased from 0.5)
        // - More compact and realistic fire spread
        
        // Create flame components with different sizes - more flames, more realistic
        this.flames = [];
        this.numFlames = 15; // More flames for denser effect
        
        // Create multiple flame layers with realistic tapering
        for (let i = 0; i < this.numFlames; i++) {
            // Calculate height and radius to create natural conic shape - ADJUSTED HEIGHT
            // Height range: 0.8 to 1.8 units (increased minimum from 0.5)
            const heightLayer = i / this.numFlames; // 0 to 1
            const baseRadius = 1.8 - (heightLayer * 1.2); // 1.8 at bottom, 0.6 at top (wider)
            const height = 0.8 + heightLayer * 1.0; // 0.8 at bottom, 1.8 at top (slightly higher)
            
            this.flames.push({
                cone: new MyCone(scene, 8, 1),
                pyramid: new MyPyramid(scene, 6, 1),
                baseHeight: heightLayer * 0.5, // Base height of flame (slightly higher)
                maxHeight: height,
                baseRadius: baseRadius,
                angle: (Math.PI * 2 * i) / this.numFlames + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                flickerSpeed: 0.6 + Math.random() * 0.6
            });
        }
        
        // Create embers/sparks - adjusted for new fire height
        // Ember height: 0.5 to 3.0 units (adjusted to match new flame height)
        this.embers = [];
        this.numEmbers = 15; // Slightly fewer embers for lower fires
        for (let i = 0; i < this.numEmbers; i++) {
            this.embers.push({
                cylinder: new MyCylinder(scene, 4, 1),
                x: (Math.random() - 0.5) * 3.5, // Wider area
                y: Math.random() * 2.5 + 0.5, // Adjusted height (2.5 instead of 2)
                z: (Math.random() - 0.5) * 3.5, // Wider area
                scale: 0.01 + Math.random() * 0.02,
                phase: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.4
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
                emission_g = 0.2 + (0.5 * t); // Stronger emission gradually
                emission_b = 0.05 + (0.15 * t);
            } else {
                // Transition from Orange to Yellow (second half)
                const t = (factor - 0.5) * 2; // 0 to 1
                r = 1.0;
                g = 0.7 + (0.25 * t); // 0.7 -> 0.95
                b = 0.2 + (0.3 * t); // 0.2 -> 0.5
                emission_g = 0.7 + (0.25 * t); // Very strong emission in yellow
                emission_b = 0.2 + (0.3 * t);
            }
            
            const material = new CGFappearance(this.scene);
            material.setAmbient(r, g, b, 1);
            material.setDiffuse(r, g * 1.1, b * 1.2, 1);
            material.setSpecular(r * 0.6, g * 0.4, b * 0.2, 1);
            material.setEmission(r, emission_g, emission_b, 1); // Strong emission for glow
            
            this.fireMaterials.push(material);
        }
    }
    
    update(deltaTime) {
        this.time += deltaTime * 0.001; // Convert to seconds
        
        // Update ember positions
        for (let ember of this.embers) {
            ember.y += ember.speed * deltaTime * 0.01;
            if (ember.y > 3.0) { // Maximum height adjusted to match new fire height
                ember.y = 0.5;
                ember.x = (Math.random() - 0.5) * 3.5; // Wider area
                ember.z = (Math.random() - 0.5) * 3.5; // Wider area
            }
        }
    }
    
    display() {
        const s = this.scene;
        
        // Enable blending for realistic fire effect
        s.gl.enable(s.gl.BLEND);
        s.gl.blendFunc(s.gl.SRC_ALPHA, s.gl.ONE_MINUS_SRC_ALPHA);
        
        s.pushMatrix();
        
        // Draw main flames only (no logs)
        this.drawFlames();
        
        // Draw embers/sparks
        this.drawEmbers();
        
        s.popMatrix();
        
        // Disable blending
        s.gl.disable(s.gl.BLEND);
    }
    
    drawFlames() {
        const s = this.scene;
        
        for (let i = 0; i < this.flames.length; i++) {
            const flame = this.flames[i];
            
            // Calculate flickering animation
            const flicker = Math.sin(this.time * flame.flickerSpeed + flame.phase) * 0.4 + 0.6;
            const heightVariation = Math.sin(this.time * flame.flickerSpeed * 1.8 + flame.phase) * 0.3 + 0.7;
            const currentHeight = flame.maxHeight * flicker * heightVariation * this.intensity;
            const currentRadius = flame.baseRadius * flicker * 0.9;
            
            // Position variation - greater movement and wider distribution
            const heightFactor = flame.baseHeight + 0.1; // 0.1 to 0.7 (reduced)
            const xOffset = Math.sin(this.time * 1.0 + flame.phase) * 0.25 * heightFactor;
            const zOffset = Math.cos(this.time * 0.8 + flame.phase + 1) * 0.25 * heightFactor;
            
            // Wider distribution - larger base radius for spreading
            const distributionRadius = 1.2 - (heightFactor * 0.4); // 1.2 at base, 0.8 at top
            const x = Math.cos(flame.angle) * distributionRadius + xOffset;
            const z = Math.sin(flame.angle) * distributionRadius + zOffset;
            
            s.pushMatrix();
            s.translate(x, flame.baseHeight, z);
            
            // Rotate flames for more variation
            s.rotate(Math.sin(this.time * 0.4 + flame.phase) * 0.15, 0, 1, 0);
            
            // DYNAMIC GRADIENT BASED ON HEIGHT AND TIME
            // Calculate relative height of this specific flame (0 = base, 1 = maximum top)
            const maxPossibleHeight = 1.8 * this.intensity; // New maximum possible height (adjusted)
            const baseRelativeHeight = (flame.baseHeight + currentHeight * 0.5) / maxPossibleHeight;
            
            // Temporal variation for more dynamic colors - flames oscillate between tones
            const temporalColorShift = Math.sin(this.time * 2.0 + flame.phase) * 0.15;
            const intensityBoost = Math.sin(this.time * 3.0 + flame.phase * 2) * 0.1 + 0.9;
            
            // Adjusted height with temporal effects
            let adjustedHeight = baseRelativeHeight + temporalColorShift;
            adjustedHeight = Math.max(0, Math.min(1, adjustedHeight)) * intensityBoost;
            
            // Choose gradient material (0-9) based on dynamic height
            const materialIndex = Math.floor(adjustedHeight * 9);
            const clampedIndex = Math.max(0, Math.min(8, materialIndex));
            
            this.fireMaterials[clampedIndex].apply();
            
            // Scale with taper effect - more pronounced for lower and wider fire
            const taperFactor = 1.4 - (heightFactor * 0.8); // 1.4 at base, 0.6 at top (more contrast)
            const heightScale = currentHeight * (0.7 + heightFactor * 0.3); // Reduced height factor
            
            s.scale(currentRadius * taperFactor, heightScale, currentRadius * taperFactor);
            
            // Different shapes for better visual variety
            const shapeVariation = Math.sin(this.time * 0.5 + flame.phase) * 0.1 + 1.0;
            if (i % 5 === 0) {
                // Pointed but lower flames
                s.scale(0.9, 1.1 * shapeVariation, 0.9);
                flame.cone.display();
            } else if (i % 5 === 1) {
                // Very wide at base flames
                s.scale(1.4, 0.7 * shapeVariation, 1.4);
                flame.pyramid.display();
            } else if (i % 5 === 2) {
                // Medium and thin flames
                s.scale(0.8, 1.0 * shapeVariation, 0.8);
                flame.cone.display();
            } else if (i % 5 === 3) {
                // Wide and low flames
                s.scale(1.3, 0.8 * shapeVariation, 1.3);
                flame.pyramid.display();
            } else {
                // Balanced shape flames
                s.scale(1.1, 0.9 * shapeVariation, 1.1);
                flame.cone.display();
            }
            
            s.popMatrix();
        }
    }
    
    setIntensity(intensity) {
        this.intensity = Math.max(0.1, Math.min(2.0, intensity));
    }
}