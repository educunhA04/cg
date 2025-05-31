import { CGFobject } from '../lib/CGF.js';

export class MyCube extends CGFobject {
  constructor(scene) {
    super(scene);
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [
      // front face
      -0.5, -0.5,  0.5,
       0.5, -0.5,  0.5,
       0.5,  0.5,  0.5,
      -0.5,  0.5,  0.5,
      // back face
      -0.5, -0.5, -0.5,
      -0.5,  0.5, -0.5,
       0.5,  0.5, -0.5,
       0.5, -0.5, -0.5,
      // top face
      -0.5,  0.5, -0.5,
      -0.5,  0.5,  0.5,
       0.5,  0.5,  0.5,
       0.5,  0.5, -0.5,
      // bottom face
      -0.5, -0.5, -0.5,
       0.5, -0.5, -0.5,
       0.5, -0.5,  0.5,
      -0.5, -0.5,  0.5,
      // right face
       0.5, -0.5, -0.5,
       0.5,  0.5, -0.5,
       0.5,  0.5,  0.5,
       0.5, -0.5,  0.5,
      // left face
      -0.5, -0.5, -0.5,
      -0.5, -0.5,  0.5,
      -0.5,  0.5,  0.5,
      -0.5,  0.5, -0.5,
    ];

    this.normals = [
      // front
      0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
      // back
      0, 0,-1,  0, 0,-1,  0, 0,-1,  0, 0,-1,
      // top
      0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0,
      // bottom
      0,-1, 0,  0,-1, 0,  0,-1, 0,  0,-1, 0,
      // right
      1, 0, 0,  1, 0, 0,  1, 0, 0,  1, 0, 0,
      // left
     -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0,
    ];

    // Texture coordinates - IDENTICAL mapping for all faces to ensure consistency
    // This ensures wallMap.png is oriented the same way on every face
    const texRepeatX = 3.0; // Horizontal repetitions
    const texRepeatY = 1.5; // Vertical repetitions (creates horizontal brick aspect)
    
    this.texCoords = [
      // ALL faces use IDENTICAL texture coordinate mapping
      // This prevents rotation/orientation issues
      
      // front face
      0, texRepeatY,   texRepeatX, texRepeatY,   texRepeatX, 0,   0, 0,
      // back face - SAME mapping
      0, texRepeatY,   texRepeatX, texRepeatY,   texRepeatX, 0,   0, 0,
      // top face - SAME mapping  
      0, texRepeatY,   texRepeatX, texRepeatY,   texRepeatX, 0,   0, 0,
      // bottom face - SAME mapping
      0, texRepeatY,   texRepeatX, texRepeatY,   texRepeatX, 0,   0, 0,
      // right face - SAME mapping
      0, texRepeatY,   texRepeatX, texRepeatY,   texRepeatX, 0,   0, 0,
      // left face - SAME mapping
      0, texRepeatY,   texRepeatX, texRepeatY,   texRepeatX, 0,   0, 0,
    ];

    this.indices = [
      0,1,2,   0,2,3,    // front
      4,5,6,   4,6,7,    // back
      8,9,10,  8,10,11,  // top
      12,13,14,12,14,15, // bottom
      16,17,18,16,18,19, // right
      20,21,22,20,22,23  // left
    ];

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
