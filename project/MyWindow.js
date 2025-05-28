// MyWindow.js
import { CGFobject, CGFappearance } from '../lib/CGF.js';

export class MyWindow extends CGFobject {
  /**
   * @param {CGFscene} scene 
   * @param {number} width  
   * @param {number} height 
   * @param {CGFtexture} texture 
   */
  constructor(scene, width = 1, height = 1, texture) {
    super(scene);
    this.width = width;
    this.height = height;
    this.texture = texture;

    this.initBuffers();

    this.appearance = new CGFappearance(this.scene);
    this.appearance.setAmbient(0.2, 0.2, 0.2, 1);
    this.appearance.setDiffuse(0.8, 0.8, 0.8, 1);
    this.appearance.setSpecular(0.1, 0.1, 0.1, 1);
    this.appearance.setShininess(10);
    this.appearance.setTexture(this.texture);
    this.appearance.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
  }

  initBuffers() {
    const w = this.width * 0.5;
    const h = this.height * 0.5;

    this.vertices = [
      -w, -h,  0,
       w, -h,  0,
       w,  h,  0,
      -w,  h,  0
    ];

    this.normals = [
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
      0, 0, 1
    ];

    this.texCoords = [
      0, 1,
      1, 1,
      1, 0,
      0, 0
    ];

    this.indices = [
      0, 1, 2,
      0, 2, 3
    ];

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  display() {
    this.appearance.apply();
    super.display();
  }
}
