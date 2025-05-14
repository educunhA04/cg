import { CGFobject } from '../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCone } from './MyCone.js';
import { CGFappearance } from '../lib/CGF.js';
import { CGFtexture } from '../lib/CGF.js';

export class MyTree extends CGFobject {
  constructor(scene, tiltAngle, tiltAxis, trunkRadius, treeHeight, canopyColor) {
    super(scene);
    this.tiltAngle = tiltAngle * Math.PI / 180;
    this.tiltAxis = tiltAxis;
    this.trunkRadius = trunkRadius;
    this.treeHeight = treeHeight;
    this.canopyColor = canopyColor;

    // Height distribution
    this.trunkHeight = this.treeHeight * 0.2;
    this.canopyHeight = this.treeHeight * 0.8;

    // Initialize objects with texture coordinates
    this.trunk = new MyCylinder(this.scene, 16, 1, true, true);
    this.cones = [];
    for (let i = 0; i < 3; i++) {
      this.cones.push(new MyCone(this.scene, 16, 1, true, true));
    }

    // Trunk appearance with texture
    this.trunkAppearance = new CGFappearance(this.scene);
    this.trunkTexture = new CGFtexture(this.scene, 'images/tronco.png');
    this.trunkAppearance.setTexture(this.trunkTexture);
    this.trunkAppearance.setTextureWrap('REPEAT', 'REPEAT');
    this.trunkAppearance.setAmbient(0.55, 0.27, 0.07, 1.0);
    this.trunkAppearance.setDiffuse(0.55, 0.27, 0.07, 1.0);
    this.trunkAppearance.setSpecular(0.2, 0.2, 0.2, 1.0);
    this.trunkAppearance.setShininess(10);
    
    // Canopy appearance with texture
    this.canopyAppearance = new CGFappearance(this.scene);
    this.canopyAppearance.setAmbient(...this.canopyColor, 1.0);
    this.canopyAppearance.setDiffuse(...this.canopyColor, 1.0);
    this.canopyAppearance.setSpecular(0.1, 0.3, 0.1, 1.0);
    this.canopyAppearance.setShininess(5);
    this.leavesTexture = new CGFtexture(this.scene, 'images/folhas.png');
    this.canopyAppearance.setTexture(this.leavesTexture);
    this.canopyAppearance.setTextureWrap('REPEAT', 'REPEAT');
  }

  display() {
    this.scene.pushMatrix();
    this.scene.translate(0, -0.45, 0);

    // --- TRUNK ---
    this.scene.pushMatrix();
    this.scene.translate(0, this.trunkHeight / 2, 0);
    this.scene.rotate(-Math.PI / 2, 1, 0, 0); // Rotate to vertical
    
    // Calculate texture scaling factors
    const trunkCircunference = 2 * Math.PI * this.trunkRadius;
    const trunkTextureScaleX = 1; // Repeat around circumference
    const trunkTextureScaleY = this.trunkHeight / (this.trunkRadius * 2); // Scale vertically
    
    this.scene.scale(this.trunkRadius, this.trunkRadius, this.trunkHeight);
    this.trunkAppearance.apply();
    
    // Apply texture scaling
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_WRAP_S, this.scene.gl.REPEAT);
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_WRAP_T, this.scene.gl.REPEAT);
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MIN_FILTER, this.scene.gl.LINEAR);
    
    this.trunk.display();
    this.scene.popMatrix();

    // --- CANOPY ---
    this.canopyAppearance.apply();
    const levelHeight = this.canopyHeight / 3;
    const overlap = 0.2;
    
    for (let i = 0; i < 3; i++) {
      this.scene.pushMatrix();
      const yOffset = this.trunkHeight + i * levelHeight * (1 - overlap);
      const radius = this.trunkRadius * 2 * (1 - i / 3);

      this.scene.translate(0, yOffset, 0);
      
      if (i > 0) {
        const tiltIncrement = this.tiltAngle * (i / 3);
        if (this.tiltAxis === 'x') {
          this.scene.rotate(tiltIncrement, 1, 0, 0);
        } else if (this.tiltAxis === 'z') {
          this.scene.rotate(tiltIncrement, 0, 0, 1);
        }
      }

      // Calculate texture scaling for leaves
      const coneTextureScaleX = 2; // Horizontal repeat
      const coneTextureScaleY = 1; // Vertical repeat
      
      this.scene.scale(radius, levelHeight, radius);
      
      // Apply texture scaling
      this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_WRAP_S, this.scene.gl.REPEAT);
      this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_WRAP_T, this.scene.gl.REPEAT);
      this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MIN_FILTER, this.scene.gl.LINEAR);
      
      this.cones[i].display();
      this.scene.popMatrix();
    }

    this.scene.popMatrix();
  }
}