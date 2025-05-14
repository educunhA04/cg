import { CGFobject } from '../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCone } from './MyCone.js';
import { CGFappearance } from '../lib/CGF.js';

export class MyTree extends CGFobject {
  constructor(scene, tiltAngle, tiltAxis, trunkRadius, treeHeight, canopyColor) {
    super(scene);
    this.tiltAngle = tiltAngle * Math.PI / 180; // Convert to radians
    this.tiltAxis = tiltAxis;
    this.trunkRadius = trunkRadius;
    this.treeHeight = treeHeight;
    this.canopyColor = canopyColor;

    // Height distribution
    this.trunkHeight = this.treeHeight * 0.2; // 20% of total height
    this.canopyHeight = this.treeHeight * 0.8; // 80% of total height

    // Initialize trunk (cylinder)
    this.trunk = new MyCylinder(this.scene, 16, 1);

    // Initialize canopy (cones)
    this.canopyLevels = 3; // Fixed number of levels for simplicity
    this.cones = [];
    for (let i = 0; i < this.canopyLevels; i++) {
      this.cones.push(new MyCone(this.scene, 16, 1));
    }

    // Trunk appearance (brown)
    this.trunkAppearance = new CGFappearance(this.scene);
    this.trunkAppearance.setAmbient(0.55, 0.27, 0.07, 1.0);
    this.trunkAppearance.setDiffuse(0.55, 0.27, 0.07, 1.0);

    // Canopy appearance (green)
    this.canopyAppearance = new CGFappearance(this.scene);
    this.canopyAppearance.setAmbient(...this.canopyColor, 1.0);
    this.canopyAppearance.setDiffuse(...this.canopyColor, 1.0);
  }

  display() {
    this.scene.pushMatrix();
    this.scene.translate(0, -0.45, 0);

    // --- TRUNK ---
    this.scene.pushMatrix();
    this.scene.translate(0, this.trunkHeight / 2, 0); // Center trunk vertically
    this.scene.rotate(-Math.PI / 2, 1, 0, 0); // Rotate to vertical
    this.scene.scale(this.trunkRadius, this.trunkRadius, this.trunkHeight); // Scale to desired size
    this.trunkAppearance.apply();
    this.trunk.display();
    this.scene.popMatrix();

    // --- CANOPY ---
    this.canopyAppearance.apply();
    const levelHeight = this.canopyHeight / this.canopyLevels;
    const overlap = 0.2; // small overlap between cones
    
    for (let i = 0; i < this.canopyLevels; i++) {
      this.scene.pushMatrix();
      const yOffset = this.trunkHeight + i * levelHeight * (1 - overlap);
      const radius = this.trunkRadius * 2 * (1 - i / this.canopyLevels);

      // Position the cone
      this.scene.translate(0, yOffset, 0);
      
      // First cone (i=0) has no tilt, subsequent cones get increasing tilt
      if (i > 0) {
        const tiltIncrement = this.tiltAngle * (i / this.canopyLevels);
        if (this.tiltAxis === 'x') {
          this.scene.rotate(tiltIncrement, 1, 0, 0);
          
        } else if (this.tiltAxis === 'z') {
          this.scene.rotate(tiltIncrement, 0, 0, 1);
        }
      }

      this.scene.scale(radius, levelHeight, radius);
      this.cones[i].display();
      this.scene.popMatrix();
    }

    this.scene.popMatrix();
  }
}