import {CGFobject} from '../lib/CGF.js';
/**
 * MyParallelogram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyParallelogram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        

        this.vertices = [
            0, 0, 0,  // 0
            1, 1, 0,  // 1
            2, 0, 0,  // 2
            3, 1, 0,  // 3

            0, 2, 1,  // 4
            2, 3, 1,  // 5
            1, 2, 0,  // 6
            1, 3, 2,  // 7
        ];
        this.indices = [
            0, 2, 1,
            2, 3, 1,
            1, 2, 0,
            1, 3, 2
        ];
        
        this.texCoords = [
			0.25, 0.75,
            0.5, 1,
            0.75, 0.75,
            1,1,
            0.25, 0.75,
            0.5, 1,
            0.75, 0.75,
            1,1,
		];
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
