import { CGFobject } from '../lib/CGF.js';

export class MyCircle extends CGFobject {
  /**
   * @param {CGFscene} scene
   * @param {number} slices
   */
  constructor(scene, slices = 32) {
    super(scene);
    this.slices = slices;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [0, 0, 0];
    this.normals  = [0, 0, 1];
    this.texCoords = [0.5, 0.5];
    this.indices = [];

    const r = 0.5;
    for (let i = 0; i <= this.slices; i++) {
      const ang = (2*Math.PI*i)/this.slices;
      const x = r * Math.cos(ang);
      const y = r * Math.sin(ang);
      this.vertices.push(x, y, 0);
      this.normals.push(0, 0, 1);
      this.texCoords.push(0.5 + x/r*0.5, 0.5 + y/r*0.5);
      if (i > 0) {
        this.indices.push(0, i, i+1);
      }
    }
    this.indices.push(0, this.slices, 1);

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
