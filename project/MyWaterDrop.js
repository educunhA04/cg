// MyWaterDrop.js
import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCube } from './MyCube.js';

export class MyWaterDrop extends CGFobject {
    constructor(scene, x, y, z) {
        super(scene);
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.z = z;
        
        // Simple cube as water drop
        this.cube = new MyCube(scene);
        
        // Simple blue material
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.2, 0.4, 0.8, 1);
        this.material.setDiffuse(0.3, 0.6, 1.0, 1);
        this.material.setSpecular(0.8, 0.9, 1.0, 1);
        this.material.setShininess(50);
        
        // Animation properties
        this.speed = 0.1 + Math.random() * 0.05;
        this.lifetime = 2000 + Math.random() * 1000; // 2-3 seconds
        this.age = 0;
        this.active = true;
    }
        
    update(deltaTime) {
        if (!this.active) return;
        
        // deltaTime está em milissegundos, convertemos para segundos para a física
        const deltaSeconds = deltaTime / 1000;
        
        // Ajuste a velocidade conforme necessário
        this.y -= this.speed * deltaSeconds * 5; // Multiplicador para tornar a queda mais visível
        
        this.age += deltaTime;
        
        if (this.age >= this.lifetime || this.y <= 0) {
            this.active = false;
        }
    }
    display() {
        if (!this.active) return;
        
        this.scene.pushMatrix();
        this.scene.translate(this.x, this.y, this.z);
        this.scene.scale(0.2, 0.2, 0.2); // Small cube
        this.material.apply();
        this.cube.display();
        this.scene.popMatrix();
    }
    
    isActive() {
        return this.active;
    }
}