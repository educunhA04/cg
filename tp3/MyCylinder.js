import { CGFobject } from "../lib/CGF.js";

export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
    this.vertices = [];
    this.normals = [];
    this.indices = [];

    const angleStep = 2 * Math.PI / this.slices;
    const yStep = 1 / this.stacks;

    // Generate vertices and normals with height along Y axis
    for (let i = 0; i <= this.slices; i++) {
        const angle = i * angleStep;
        const x = Math.cos(angle);
        const z = Math.sin(angle);

        for (let j = 0; j <= this.stacks; j++) {
            const y = j * yStep;
            this.vertices.push(x, y, z); // height in Y
            this.normals.push(x, 0, z);  // radial normals
        }
    }

    const vertsPerSlice = this.stacks + 1;

    // Build indices for the side surface
    for (let i = 0; i < this.slices; i++) {
        for (let j = 0; j < this.stacks; j++) {
            const a = i * vertsPerSlice + j;
            const b = (i + 1) * vertsPerSlice + j;
            const c = b + 1;
            const d = a + 1;

            // Front face
            this.indices.push(a, b, c);
            this.indices.push(a, c, d);

            // Back face (optional for double-sided)
            this.indices.push(a, c, b);
            this.indices.push(a, d, c);
        }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
}

}
