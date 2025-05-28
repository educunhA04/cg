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
            // Calcular altura e raio para criar formato cônico natural - MAIS BAIXO E MAIS LARGO
            const heightLayer = i / this.numFlames; // 0 to 1
            const baseRadius = 1.8 - (heightLayer * 1.2); // 1.8 no fundo, 0.6 no topo (mais largo)
            const height = 0.8 + heightLayer * 1.5; // 0.8 no fundo, 2.3 no topo (mais baixo)
            
            this.flames.push({
                cone: new MyCone(scene, 8, 1),
                pyramid: new MyPyramid(scene, 6, 1),
                baseHeight: heightLayer * 0.6, // Altura da base da chama (mais baixo)
                maxHeight: height,
                baseRadius: baseRadius,
                angle: (Math.PI * 2 * i) / this.numFlames + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                flickerSpeed: 0.6 + Math.random() * 0.6,
                layer: Math.floor(heightLayer * 3) // 0, 1, ou 2 para cores diferentes
            });
        }
        
        // Create embers/sparks - ajustar para nova área
        this.embers = [];
        this.numEmbers = 20;
        for (let i = 0; i < this.numEmbers; i++) {
            this.embers.push({
                cylinder: new MyCylinder(scene, 4, 1),
                x: (Math.random() - 0.5) * 3.5, // Área mais ampla
                y: Math.random() * 3 + 0.5, // Altura reduzida
                z: (Math.random() - 0.5) * 3.5, // Área mais ampla
                scale: 0.01 + Math.random() * 0.02,
                phase: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.4
            });
        }
        
        this.initMaterials();
    }
    
    initMaterials() {
        // Base fire material (deep red) - muito mais intenso
        this.fireBaseMat = new CGFappearance(this.scene);
        this.fireBaseMat.setAmbient(1.0, 0.2, 0.05, 1);
        this.fireBaseMat.setDiffuse(1.0, 0.3, 0.1, 1);
        this.fireBaseMat.setSpecular(0.5, 0.1, 0.0, 1);
        this.fireBaseMat.setEmission(1.0, 0.4, 0.1, 1);
        
        // Mid fire material (orange) - muito vibrante
        this.fireMidMat = new CGFappearance(this.scene);
        this.fireMidMat.setAmbient(1.0, 0.6, 0.2, 1);
        this.fireMidMat.setDiffuse(1.0, 0.7, 0.3, 1);
        this.fireMidMat.setSpecular(0.6, 0.2, 0.0, 1);
        this.fireMidMat.setEmission(1.0, 0.7, 0.25, 1);
        
        // Top fire material (yellow) - muito brilhante
        this.fireTopMat = new CGFappearance(this.scene);
        this.fireTopMat.setAmbient(1.0, 0.95, 0.4, 1);
        this.fireTopMat.setDiffuse(1.0, 1.0, 0.6, 1);
        this.fireTopMat.setSpecular(0.8, 0.5, 0.2, 1);
        this.fireTopMat.setEmission(1.0, 0.95, 0.5, 1);
        
        // Ember material (bright orange-red)
        this.emberMat = new CGFappearance(this.scene);
        this.emberMat.setAmbient(1.0, 0.4, 0.1, 1);
        this.emberMat.setDiffuse(1.0, 0.5, 0.2, 1);
        this.emberMat.setSpecular(0.3, 0.1, 0.0, 1);
        this.emberMat.setEmission(1.0, 0.6, 0.3, 1);
    }
    
    update(deltaTime) {
        this.time += deltaTime * 0.001; // Convert to seconds
        
        // Update ember positions
        for (let ember of this.embers) {
            ember.y += ember.speed * deltaTime * 0.01;
            if (ember.y > 4) { // Altura máxima reduzida de 6 para 4
                ember.y = 0.5;
                ember.x = (Math.random() - 0.5) * 3.5; // Área mais ampla
                ember.z = (Math.random() - 0.5) * 3.5; // Área mais ampla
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
            const currentRadius = flame.baseRadius * flicker * 0.9;
            
            // Position variation - maior movimento e distribuição mais ampla
            const heightFactor = flame.baseHeight + 0.1; // 0.1 to 0.7 (reduzido)
            const xOffset = Math.sin(this.time * 1.0 + flame.phase) * 0.25 * heightFactor;
            const zOffset = Math.cos(this.time * 0.8 + flame.phase + 1) * 0.25 * heightFactor;
            
            // Distribuição mais ampla - raio base maior para espalhamento
            const distributionRadius = 1.2 - (heightFactor * 0.4); // 1.2 na base, 0.8 no topo
            const x = Math.cos(flame.angle) * distributionRadius + xOffset;
            const z = Math.sin(flame.angle) * distributionRadius + zOffset;
            
            s.pushMatrix();
            s.translate(x, flame.baseHeight, z);
            
            // Rotate flames for more variation
            s.rotate(Math.sin(this.time * 0.4 + flame.phase) * 0.15, 0, 1, 0);
            
            // Choose material based on flame layer
            if (flame.layer === 0) {
                this.fireBaseMat.apply(); // Bottom flames - deep red
            } else if (flame.layer === 1) {
                this.fireMidMat.apply();  // Middle flames - bright orange
            } else {
                this.fireTopMat.apply();  // Top flames - bright yellow
            }
            
            // Scale with taper effect - mais pronunciado para fogo mais baixo e largo
            const taperFactor = 1.4 - (heightFactor * 0.8); // 1.4 na base, 0.6 no topo (mais contraste)
            const heightScale = currentHeight * (0.7 + heightFactor * 0.3); // Fator de altura reduzido
            
            s.scale(currentRadius * taperFactor, heightScale, currentRadius * taperFactor);
            
            // Different shapes for better visual variety
            const shapeVariation = Math.sin(this.time * 0.5 + flame.phase) * 0.1 + 1.0;
            if (i % 5 === 0) {
                // Chamas pontiagudas mas mais baixas
                s.scale(0.9, 1.1 * shapeVariation, 0.9);
                flame.cone.display();
            } else if (i % 5 === 1) {
                // Chamas muito largas na base
                s.scale(1.4, 0.7 * shapeVariation, 1.4);
                flame.pyramid.display();
            } else if (i % 5 === 2) {
                // Chamas médias e finas
                s.scale(0.8, 1.0 * shapeVariation, 0.8);
                flame.cone.display();
            } else if (i % 5 === 3) {
                // Chamas largas e baixas
                s.scale(1.3, 0.8 * shapeVariation, 1.3);
                flame.pyramid.display();
            } else {
                // Chamas com forma equilibrada
                s.scale(1.1, 0.9 * shapeVariation, 1.1);
                flame.cone.display();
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