import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCube } from './MyCube.js';

export class MyWaterDrop extends CGFobject {
    constructor(scene, startX, startY, startZ) {
        super(scene);
        this.scene = scene;
        
        // Position
        this.x = startX;
        this.y = startY;
        this.z = startZ;
        
        // Animation
        this.fallSpeed = 0.15;
        this.lifeTime = 4000; // 4 seconds
        this.age = 0;
        this.active = true;
        
        // Visual
        this.cube = new MyCube(scene);
        this.scale = 0.3 + Math.random() * 0.2; // Random size
        
        // Material
        this.waterMaterial = new CGFappearance(scene);
        this.waterMaterial.setAmbient(0.2, 0.4, 0.8, 0.9);
        this.waterMaterial.setDiffuse(0.3, 0.6, 1.0, 0.9);
        this.waterMaterial.setSpecular(0.8, 0.9, 1.0, 0.9);
        this.waterMaterial.setShininess(50);
    }
    
    update(deltaTime) {
        if (!this.active) return;
        
        // Fall down
        this.y -= this.fallSpeed * deltaTime * 0.1;
        
        // Age the drop
        this.age += deltaTime;
        
        // Deactivate when too old or hits ground
        if (this.age >= this.lifeTime || this.y <= 0) {
            this.active = false;
        }
    }
    
    display() {
        if (!this.active) return;
        
        const s = this.scene;
        
        s.pushMatrix();
        s.translate(this.x, this.y, this.z);
        s.scale(this.scale, this.scale, this.scale);
        this.waterMaterial.apply();
        this.cube.display();
        s.popMatrix();
    }
    
    isActive() {
        return this.active;
    }
}