// MyQuad.js
import { CGFobject } from '../lib/CGF.js';

export class MyQuad extends CGFobject {
    constructor(scene) {
        super(scene);

        this.slices = slices;
        this.stacks = stacks;

        this.initBuffers();
    }
    initBuffers() {
        this.vertices = [
            -0.5,  0.5, 0,
            -0.5, -0.5, 0,
             0.5,  0.5, 0,
             0.5, -0.5, 0
        ];
        this.indices = [
            0, 1, 2,
            2, 1, 3
        ];
        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
