import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCone } from './MyCone.js';
import { MyCube } from './MyCube.js';
import { CGFtexture } from '../lib/CGF.js';

export class MyHeli extends CGFobject {
  constructor(scene) {
    super(scene);
    this.scene = scene;

    // Main components
    this.body = new MySphere(scene, 20, 10);
    this.cockpit = new MySphere(scene, 20, 10);
    this.tailBoom = new MyCylinder(scene, 10, 4);
    this.tailFin = new MyCube(scene);
    
    // Rotors
    this.mainRotor = new MyCylinder(scene, 10, 4);
    this.mainRotorBlade = new MyCube(scene);

    // In the constructor, replace the tail rotor components with:
    this.tailRotorHub = new MyCylinder(scene, 6, 2);
    this.tailRotorBlade = new MyCube(scene);

    // Landing gear
    this.skid = new MyCylinder(scene, 10, 2);
    this.skidSupport = new MyCylinder(scene, 10, 2);
    
    // Optional accessories
    this.rope = new MyCylinder(scene, 6, 2);
    this.bucket = new MyCylinder(scene, 10, 4);

    // Initialize textures  
    this.initTextures();
    // Initialize materials
    this.initMaterials();
  }

  initTextures() {
    // Load high-resolution textures
    this.bodyTexture = new CGFtexture(this.scene, 'images/heli_body.png');
    this.bodyDoorTexture = new CGFtexture(this.scene, 'images/heli_body2.png');
    this.bodyTexture3 = new CGFtexture(this.scene, 'images/heli_body3.png');
    this.metalTexture = new CGFtexture(this.scene, 'images/metal_plate.png');
    this.glassTexture = new CGFtexture(this.scene, 'images/heli_glass.png');
    this.rotorTexture = new CGFtexture(this.scene, 'images/carbon_fiber.png');
  }

  initMaterials() {

    // --- Door Material ---
    this.heliMatDoor = new CGFappearance(this.scene);
    this.heliMatDoor.setTexture(this.bodyDoorTexture);
    this.heliMatDoor.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMatDoor.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMatDoor.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMatDoor.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMatDoor.setShininess(30);


    // --- Body Material ---
    this.heliMat = new CGFappearance(this.scene);
    this.heliMat.setTexture(this.bodyTexture);
    this.heliMat.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat.setShininess(30);

    // --- Body Material 3 ---
    this.heliMat3 = new CGFappearance(this.scene);
    this.heliMat3.setTexture(this.bodyTexture3);
    this.heliMat3.setTextureWrap('REPEAT', 'REPEAT');
    this.heliMat3.setAmbient(0.4, 0.4, 0.4, 1);
    this.heliMat3.setDiffuse(0.8, 0.8, 0.8, 1);
    this.heliMat3.setSpecular(0.3, 0.3, 0.3, 1);
    this.heliMat3.setShininess(30);

    // --- Cockpit Glass Material ---
    this.glassMat = new CGFappearance(this.scene);
    this.glassMat.setTexture(this.glassTexture);
    this.glassMat.setTextureWrap('REPEAT', 'REPEAT');
    this.glassMat.setAmbient(0.4, 0.4, 0.6, 0.5);  
    this.glassMat.setDiffuse(0.5, 0.5, 0.8, 0.5);  
    this.glassMat.setSpecular(1.0, 1.0, 1.0, 0.5); 
    this.glassMat.setShininess(150);


    // --- Metal Material ---
    this.metalMat = new CGFappearance(this.scene);
    this.metalMat.setTexture(this.metalTexture);
    this.metalMat.setTextureWrap('REPEAT', 'REPEAT');
    this.metalMat.setAmbient(0.3, 0.3, 0.3, 1);
    this.metalMat.setDiffuse(0.8, 0.8, 0.8, 1);
    this.metalMat.setSpecular(0.9, 0.9, 0.9, 1);
    this.metalMat.setShininess(100);

    // --- Rotor Material ---
    this.rotorMat = new CGFappearance(this.scene);
    this.rotorMat.setTexture(this.rotorTexture);
    this.rotorMat.setTextureWrap('REPEAT', 'REPEAT');
    this.rotorMat.setAmbient(0.2, 0.2, 0.2, 1);
    this.rotorMat.setDiffuse(0.5, 0.5, 0.5, 1);
    this.rotorMat.setSpecular(0.1, 0.1, 0.1, 1);
    this.rotorMat.setShininess(10);

  }

  display() {
    const s = this.scene;

    // Main body
    s.pushMatrix();
      s.translate(0, 20.2, 0);
      s.scale(1.4, 1, 4);
      this.heliMat3.apply();
      this.body.display();
    s.popMatrix();

    s.pushMatrix();
      s.translate(0, 20.5, -0.4);
      s.scale(1.4, 1.3, 3.8);
      this.heliMatDoor.apply();
      this.body.display();
    s.popMatrix();

    // Cockpit (glass)
    s.pushMatrix();
      s.translate(0, 20.5, 2);
      s.scale(1, 1, 1.9);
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
   

    // Main rotor hub
    s.pushMatrix();
      s.translate(0, 21.5, -0.1);
      s.scale(0.3, 1.1, 0.3);
      this.rotorMat.apply();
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

     // Tail fin
    s.pushMatrix();
      s.translate(0, 20.8, -9.9);  
      s.rotate(Math.PI/2, 1, 0, 0); 
      s.scale(0.2, 1, 2.1);       
      this.heliMat.apply();
      this.tailFin.display();
    s.popMatrix();


    // Tail rotor hub
    s.pushMatrix();
      s.translate(0.4, 21.4, -10.2); 
      s.rotate(Math.PI/2, 0, 0, 1); 
      s.scale(0.2, 0.5, 0.2);
      this.rotorMat.apply();
      this.tailRotorHub.display();
    s.popMatrix();

    // Tail rotor blades (2 blades, mounted vertically on the side)
    for (let i = 0; i < 2; i++) {
      s.pushMatrix();
        s.translate(0.6, 21.4, -10.2); 
        s.rotate(i * Math.PI, 1, 0, 0); 
        s.translate(0, 0, 0.5); 
        s.scale(0.05, 0.3, 1.5); 
        this.metalMat.apply();
        this.tailRotorBlade.display();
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

    
    // Water bucket 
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
    
  }
}
