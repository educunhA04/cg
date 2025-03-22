import { CGFobject } from '../lib/CGF.js';

export class MyRedTriangleSmall extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            -1, 0, 0,
             1, 0, 0,
             0, 1, 0,
            -1, 0, 0,
             1, 0, 0,
             0, 1, 0
        ];
        this.indices = [
            0, 1, 2,
            5, 4, 3
        ];
        this.texCoords = [
			0.25, 0.75, 
            0.75, 0.75,
            0.5, 0.5,
            0.25, 0.75, 
            0.75, 0.75,
            0.5, 0.5,
		];
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
