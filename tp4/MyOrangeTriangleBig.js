import { CGFobject } from '../lib/CGF.js';

export class MyOrangeTriangleBig extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            -2, 0, 0,
             2, 0, 0,
             0, 2, 0,
            -2, 0, 0,
             2, 0, 0,
             0, 2, 0
        ];
        this.indices = [
            0, 1, 2,
            5, 4, 3
        ];
        this.texCoords = [
			1, 0,
            0.5, 0.5,
            1, 1,
            1, 0,
            0.5, 0.5,
            1, 1,
		];
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
