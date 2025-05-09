// MyTree.js
import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCone } from './MyCone.js';
import { MyPyramid } from './MyPyramid.js';

export class MyTree extends CGFobject {
  /**
   * @param {CGFscene} scene
   * @param {number} angleDeg - tilt angle in degrees
   * @param {string} axis - 'x' or 'z'
   * @param {number} trunkRadius
   * @param {number} treeHeight
   * @param {number[]} canopyColor - [r, g, b] in range 0-1
   */
  constructor(scene, angleDeg, axis, trunkRadius, treeHeight, canopyColor) {
    super(scene);
    this.angle = (angleDeg * Math.PI) / 180;
    this.axis = axis.toLowerCase();
    this.trunkRadius = trunkRadius;
    this.treeHeight = treeHeight;
    this.canopyColor = canopyColor;

    this.trunkHeight = treeHeight * 0.2;
    this.canopyHeight = treeHeight * 0.8;
    this.numPyramids = Math.floor(this.canopyHeight * 1.2);

    // Appearances
    this.trunkAppearance = new CGFappearance(scene);
    this.trunkAppearance.setAmbient(0.3, 0.2, 0.1, 1);
    this.trunkAppearance.setDiffuse(0.4, 0.3, 0.2, 1);

    this.canopyAppearance = new CGFappearance(scene);
    this.canopyAppearance.setAmbient(...this.canopyColor, 1);
    this.canopyAppearance.setDiffuse(...this.canopyColor, 1);

    // Objects
    this.trunk = new MyCone(scene, 20, this.trunkRadius, this.trunkHeight);

    this.pyramids = [];
    for (let i = 0; i < this.numPyramids; i++) {
      const scaleFactor = 1 - i / this.numPyramids;
      const radius = this.trunkRadius * (1.5 + scaleFactor);
      const height = this.canopyHeight / this.numPyramids;
      this.pyramids.push(new MyPyramid(scene, radius, height));
    }
  }

  display() {
    const s = this.scene;

    s.pushMatrix();

    // Inclination
    if (this.axis === 'x') {
      s.rotate(this.angle, 0, 0, 1);
    } else if (this.axis === 'z') {
      s.rotate(-this.angle, 1, 0, 0);
    }

    // Draw trunk
    s.pushMatrix();
    this.trunkAppearance.apply();
    this.trunk.display();
    s.popMatrix();

    // Draw canopy
    let yOffset = this.trunkHeight;
    this.canopyAppearance.apply();
    for (let i = 0; i < this.numPyramids; i++) {
      const pyramid = this.pyramids[i];
      const height = this.canopyHeight / this.numPyramids;
      s.pushMatrix();
      s.translate(0, yOffset, 0);
      pyramid.display();
      s.popMatrix();
      yOffset += height * 0.9; // small overlap
    }

    s.popMatrix();
  }
}
