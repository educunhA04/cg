import { CGFobject } from '../lib/CGF.js';

export class MyDiamond extends CGFobject {
	constructor(scene) {
		super(scene);
		this.initBuffers();
	}
	
	initBuffers() {
		this.vertices = [
			-1,  0, 0,
			 0, -1, 0,
			 0,  1, 0,
			 1,  0, 0
			
		];

		this.indices = [
			0, 1, 2,
			1, 3, 2
			
		];

		this.texCoords = [
			0, 0.5,
			0.25, 0.75,
			0.25, 0.25,
			0.5, 0.5,
			
		];

		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}
}
