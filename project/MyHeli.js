import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCone } from './MyCone.js';
import { MyCube } from './MyCube.js';

export class MyHeli extends CGFobject {
  constructor(scene) {
    super(scene);
    this.scene = scene;

    // Main components
    this.body = new MyCylinder(scene, 30, 5);
    this.body1 = new MySphere(scene, 20, 10);
    this.cockpit = new MySphere(scene, 20, 10);
    this.tailBoom = new MyCylinder(scene, 10, 4);
    this.tailFin = new MyCube(scene);
    
    // Rotors
    this.mainRotor = new MyCylinder(scene, 10, 4);
    this.mainRotorBlade = new MyCube(scene);
    this.tailRotor = new MyCube(scene);
    
    // Landing gear
    this.skid = new MyCylinder(scene, 10, 2);
    this.skidSupport = new MyCylinder(scene, 10, 2);
    
    // Optional accessories
    this.rope = new MyCylinder(scene, 6, 2);
    this.bucket = new MyCylinder(scene, 10, 4);

    // Materials
    this.heliMat = new CGFappearance(scene);
    this.heliMat.setAmbient(0.6, 0.6, 0.6, 1);
    this.heliMat.setDiffuse(0.7, 0.2, 0.2, 1); // Red color
    this.heliMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.heliMat.setShininess(10);

    this.glassMat = new CGFappearance(scene);
    this.glassMat.setAmbient(0.2, 0.2, 0.8, 0.7);
    this.glassMat.setDiffuse(0.2, 0.2, 0.8, 0.7);
    this.glassMat.setSpecular(0.8, 0.8, 0.8, 0.7);
    this.glassMat.setShininess(120);

    this.metalMat = new CGFappearance(scene);
    this.metalMat.setAmbient(0.3, 0.3, 0.3, 1);
    this.metalMat.setDiffuse(0.7, 0.7, 0.7, 1);
    this.metalMat.setSpecular(0.9, 0.9, 0.9, 1);
    this.metalMat.setShininess(100);
  }

  display() {
    const s = this.scene;

    // Main body
    /*
    s.pushMatrix();
      s.translate(0, 20.4, -0.1);
      s.rotate(Math.PI/2, 1, 0, 0);
      s.scale(1.2, 4, 1); // Wider and flatter body
      this.heliMat.apply();
      this.body.display();
    s.popMatrix();
    */

    s.pushMatrix();
      s.translate(0, 20.2, 0);
      s.scale(1.1, 1, 4);
      this.heliMat.apply();
      this.body1.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(0, 20.5, -0.4);
      s.scale(1, 1, 3.8);
      this.heliMat.apply();
      this.body1.display();
    s.popMatrix();

    // Cockpit (glass)
    s.pushMatrix();
      s.translate(0, 20.5, 2);
      s.scale(0.8, 0.8, 1.9);
      this.glassMat.apply();
      this.cockpit.display();
    s.popMatrix();

    // Tail boom
    s.pushMatrix();
      s.translate(0, 20.5,-10);
      s.scale(0.3, 0.3, 9); // Longer tail
      this.heliMat.apply();
      this.tailBoom.display();
    s.popMatrix();

    // Tail fin
    s.pushMatrix();
      s.translate(0, 20.5, -10);
      s.scale(0.8, 0.5, 0.1);
      this.heliMat.apply();
      this.tailFin.display();
    s.popMatrix();

    // Main rotor hub
    s.pushMatrix();
      s.translate(0, 21.6, 0);
      s.scale(0.3, 1.5, 0.3);
      this.mainRotor.display();
    s.popMatrix();

    // Main rotor blades (4 blades)
    for (let i = 0; i < 4; i++) {
      s.pushMatrix();
        s.translate(0, 22.6, 0);
        s.rotate(i * Math.PI/2, 0, 1, 0);
        s.translate(3, 0, 0);
        s.scale(6, 0.05, 0.3);
        this.metalMat.apply();
        this.mainRotorBlade.display();
      s.popMatrix();
    }

    // Tail rotor
    for (let i = 0; i < 4; i++) {
      s.pushMatrix();
        s.translate(0, 20.4, -10.2);
        s.rotate(0, 1, i * Math.PI/2, 0);
        s.scale(0.2, 1.5, 0.1);
        this.metalMat.apply();
        this.tailRotor.display();
      s.popMatrix();
    }
    
    // left skid 
    s.pushMatrix();
      s.translate(0.8, 18.9, -0.4);
      s.rotate(Math.PI/2, 1, 0, 0);
      s.scale(0.08, 3.5, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    // right skid
    s.pushMatrix();
      s.translate(-0.8, 18.9, -0.4);
      s.rotate(Math.PI/2, 1, 0, 0);
      s.scale(0.08, 3.5, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    // right skid support
    s.pushMatrix();
      s.translate(-0.6, 19, 1.2);
      s.rotate(Math.PI, 1, Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(-0.6, 19, -1);
      s.rotate(Math.PI, 1, Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    // left skid support
    s.pushMatrix();
      s.translate(0.5, 19, 1.2);
      s.rotate(Math.PI, 1, -Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(0.5, 19, -1);
      s.rotate(Math.PI, 1, -Math.PI, 0);
      s.scale(0.08, 0.4, 0.2);
      this.metalMat.apply();
      this.skidSupport.display();
    s.popMatrix();

    /*
    // Water bucket (optional)
    s.pushMatrix();
      s.translate(0, 18, 0);
      s.rotate(Math.PI/2, 1, 0, 0);
      this.heliMat.apply();
      this.bucket.display();
    s.popMatrix();

    // Rope
    s.pushMatrix();
        s.translate(0, 18.5, 0);
        s.scale(0.05, 1, 0.05);
        this.metalMat.apply();
        this.rope.display();
    s.popMatrix();
    */
  }
}