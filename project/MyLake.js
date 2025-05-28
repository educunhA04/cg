import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MyPlane } from './MyPlane.js';

export class MyLake extends CGFobject {
  constructor(scene) {
    super(scene);
    this.plane = new MyPlane(scene, 50);
    
    // Water appearance
    this.waterAppearance = new CGFappearance(scene);
    this.waterAppearance.setAmbient(0.1, 0.2, 0.5, 1.0);
    this.waterAppearance.setDiffuse(0.2, 0.4, 0.8, 0.7);
    this.waterAppearance.setSpecular(0.8, 0.8, 0.9, 1.0);
    this.waterAppearance.setShininess(100);
  }

  display() {
    this.scene.pushMatrix();
      this.scene.translate(40, 0.1, -30); // Position the lake
      this.scene.scale(30, 1, 20);
      this.scene.rotate(-Math.PI/2, 1, 0, 0);
      this.waterAppearance.apply();
      this.plane.display();
    this.scene.popMatrix();
  }
}