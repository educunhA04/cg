import {CGFobject} from '../lib/CGF.js';
/**
 * MyDiamond
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyDiamond extends CGFobject {
	constructor(scene) {
		super(scene);
		this.initBuffers();
	}
	
	initBuffers() {
		this.vertices = [
			// Front face vertices
			-1,  0, 0,   // 0
			 0, -1, 0,   // 1
			 0,  1, 0,   // 2
			 1,  0, 0,   // 3

			// Back face vertices (duplicate positions)
			-1,  0, 0,   // 4
			 0, -1, 0,   // 5
			 0,  1, 0,   // 6
			 1,  0, 0    // 7
		];

		this.indices = [
			// Front face (counter-clockwise order, normal: (0,0,1))
			0, 1, 2,
			1, 3, 2,

			// Back face (counter-clockwise order when viewed from the back, normal: (0,0,-1))
			6, 5, 4,
			6, 7, 5
		];

		this.normals = [
			// Front normals (pointing outwards)
			0, 0, 1,
			0, 0, 1,
			0, 0, 1,
			0, 0, 1,

			// Back normals (pointing outwards from the back)
			0, 0, -1,
			0, 0, -1,
			0, 0, -1,
			0, 0, -1
		];

		// The defined indices (and corresponding vertices)
		// will be read in groups of three to draw triangles
		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}
}
