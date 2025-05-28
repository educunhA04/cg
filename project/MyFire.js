import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCone } from './MyCone.js';
import { MyPyramid } from './MyPyramid.js';
import { MyCylinder } from './MyCylinder.js';

export class MyFire extends CGFobject {
    constructor(scene, intensity = 1.0) {
        super(scene);
        this.intensity = intensity;
        this.time = 0;
        
        // Create flame components with different sizes - mais chamas, mais realista
        this.flames = [];
        this.numFlames = 15; // Mais chamas para efeito mais denso
        
        // Create multiple flame layers with realistic tapering
        for (let i = 0; i < this.numFlames; i++) {
            // Calcular altura e raio para criar formato cônico natural
            const heightLayer = i / this.numFlames; // 0 to 1
            const baseRadius = 1.2 - (heightLayer * 0.8); // 1.2 no fundo, 0.4 no topo
            const height = 1.0 + heightLayer * 2.5; // 1.0 no fundo, 3.5 no topo
            
            this.flames.push({
                cone: new MyCone(scene, 8, 1),
                pyramid: new MyPyramid(scene, 6, 1),
                baseHeight: heightLayer * 0.8, // Altura da base da chama
                maxHeight: height,
                baseRadius: baseRadius,
                angle: (Math.PI * 2 * i) / this.numFlames + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                flickerSpeed: 0.6 + Math.random() * 0.6,
                layer: Math.floor(heightLayer * 3) // 0, 1, ou 2 para cores diferentes
            });
        }
        
        // Create embers/sparks - mais pequenos e mais numerosos
        this.embers = [];
        this.numEmbers = 20;
        for (let i = 0; i < this.numEmbers; i++) {
            this.embers.push({
                cylinder: new MyCylinder(scene, 4, 1),
                x: (Math.random() - 0.5) * 2.5,
                y: Math.random() * 5 + 0.5,
                z: (Math.random() - 0.5) * 2.5,
                scale: 0.01 + Math.random() * 0.02,
                phase: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.4
            });
        }
        
        this.initMaterials();
    }
    
    initMaterials() {
        // Base fire material (deep red) - mais intenso
        this.fireBaseMat = new CGFappearance(this.scene);
        this.fireBaseMat.setAmbient(1.0, 0.1, 0.0, 1);
        this.fireBaseMat.setDiffuse(1.0, 0.15, 0.05, 1);
        this.fireBaseMat.setSpecular(0.2, 0.0, 0.0, 1);
        this.fireBaseMat.setEmission(1.0, 0.2, 0.05, 1);
        
        // Mid fire material (orange) - mais vibrante
        this.fireMidMat = new CGFappearance(this.scene);
        this.fireMidMat.setAmbient(1.0, 0.5, 0.1, 1);
        this.fireMidMat.setDiffuse(1.0, 0.6, 0.2, 1);
        this.fireMidMat.setSpecular(0.3, 0.1, 0.0, 1);
        this.fireMidMat.setEmission(1.0, 0.5, 0.15, 1);
        
        // Top fire material (yellow) - mais brilhante
        this.fireTopMat = new CGFappearance(this.scene);
        this.fireTopMat.setAmbient(1.0, 0.9, 0.3, 1);
        this.fireTopMat.setDiffuse(1.0, 0.95, 0.5, 1);
        this.fireTopMat.setSpecular(0.5, 0.3, 0.1, 1);
        this.fireTopMat.setEmission(1.0, 0.9, 0.4, 1);
        
        // Ember material (bright orange-red)
        this.emberMat = new CGFappearance(this.scene);
        this.emberMat.setAmbient(1.0, 0.3, 0.1, 1);
        this.emberMat.setDiffuse(1.0, 0.4, 0.15, 1);
        this.emberMat.setSpecular(0.0, 0.0, 0.0, 1);
        this.emberMat.setEmission(1.0, 0.5, 0.2, 1);
        
        // Wood material for logs
        this.woodMat = new CGFappearance(this.scene);
        this.woodMat.setAmbient(0.3, 0.15, 0.05, 1);
        this.woodMat.setDiffuse(0.4, 0.2, 0.08, 1);
        this.woodMat.setSpecular(0.1, 0.05, 0.02, 1);
        this.woodMat.setShininess(5);
        
        // Charcoal material (darker logs)
        this.charcoalMat = new CGFappearance(this.scene);
        this.charcoalMat.setAmbient(0.1, 0.05, 0.05, 1);
        this.charcoalMat.setDiffuse(0.15, 0.08, 0.08, 1);
        this.charcoalMat.setSpecular(0.0, 0.0, 0.0, 1);
        this.charcoalMat.setEmission(0.2, 0.05, 0.05, 1);
    }
    
    update(deltaTime) {
        this.time += deltaTime * 0.001; // Convert to seconds
        
        // Update ember positions
        for (let ember of this.embers) {
            ember.y += ember.speed * deltaTime * 0.01;
            if (ember.y > 6) {
                ember.y = 0.5;
                ember.x = (Math.random() - 0.5) * 3;
                ember.z = (Math.random() - 0.5) * 3;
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
    
    drawLogs() {
        const s = this.scene;
        
        for (let i = 0; i < this.baseLogs.length; i++) {
            const log = this.baseLogs[i];
            
            s.pushMatrix();
            s.rotate(log.angle, 0, 1, 0);
            s.translate(0.8, 0.05, 0);
            s.rotate(Math.PI/2, 0, 0, 1);
            s.scale(0.08, log.length, 0.08);
            
            // Alternate between wood and charcoal materials
            if (i % 2 === 0) {
                this.charcoalMat.apply();
            } else {
                this.woodMat.apply();
            }
            
            log.cylinder.display();
            s.popMatrix();
        }
    }
    
    drawFlames() {
        const s = this.scene;
        
        for (let i = 0; i < this.flames.length; i++) {
            const flame = this.flames[i];
            
            // Calculate flickering animation - mais dramático
            const flicker = Math.sin(this.time * flame.flickerSpeed + flame.phase) * 0.4 + 0.6;
            const heightVariation = Math.sin(this.time * flame.flickerSpeed * 1.8 + flame.phase) * 0.3 + 0.7;
            const currentHeight = flame.maxHeight * flicker * heightVariation * this.intensity;
            const currentRadius = flame.baseRadius * flicker * 0.8;
            
            // Position variation for more realistic movement - mais movimento
            const xOffset = Math.sin(this.time * 0.9 + flame.phase) * 0.15;
            const zOffset = Math.cos(this.time * 0.7 + flame.phase + 1) * 0.15;
            
            s.pushMatrix();
            s.translate(
                Math.cos(flame.angle) * 0.4 + xOffset,
                flame.baseHeight,
                Math.sin(flame.angle) * 0.4 + zOffset
            );
            
            // Rotate flames slightly for more variation
            s.rotate(Math.sin(this.time * 0.3 + flame.phase) * 0.1, 0, 1, 0);
            
            // Choose material based on flame layer with more contrast
            if (i < this.numFlames * 0.25) {
                this.fireBaseMat.apply(); // Bottom flames - deep red
            } else if (i < this.numFlames * 0.6) {
                this.fireMidMat.apply();  // Middle flames - bright orange
            } else {
                this.fireTopMat.apply();  // Top flames - bright yellow
            }
            
            // Scale with more variation
            const scaleVariation = 0.8 + Math.sin(this.time * 2 + flame.phase) * 0.3;
            s.scale(currentRadius * scaleVariation, currentHeight, currentRadius * scaleVariation);
            
            // Alternate between different shapes for better distinction
            if (i % 4 === 0) {
                // Mais pontiagudo
                s.scale(1, 1.2, 1);
                flame.cone.display();
            } else if (i % 4 === 1) {
                // Mais largo na base
                s.scale(1.2, 0.9, 1.2);
                flame.pyramid.display();
            } else if (i % 4 === 2) {
                // Mais alto e fino
                s.scale(0.8, 1.3, 0.8);
                flame.cone.display();
            } else {
                // Forma intermediária
                s.scale(1.1, 1.0, 1.1);
                flame.pyramid.display();
            }
            
            s.popMatrix();
        }
    }
    
    drawEmbers() {
        const s = this.scene;
        
        this.emberMat.apply();
        
        for (let ember of this.embers) {
            const flicker = Math.sin(this.time * ember.speed * 3 + ember.phase) * 0.4 + 0.6;
            const currentScale = ember.scale * flicker;
            
            s.pushMatrix();
            s.translate(ember.x, ember.y, ember.z);
            s.scale(currentScale, currentScale * 2, currentScale);
            ember.cylinder.display();
            s.popMatrix();
        }
    }
    
    setIntensity(intensity) {
        this.intensity = Math.max(0.1, Math.min(2.0, intensity));
    }
}