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
        const zStep = 1 / this.stacks;

        // Generate vertices and normals (shared)
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleStep;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            for (let j = 0; j <= this.stacks; j++) {
                const z = j * zStep;
                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0);  // Already normalized
            }
        }

        const vertsPerSlice = this.stacks + 1;

        // Indices for both faces (one side, but double-sided render)
        for (let i = 0; i < this.slices; i++) {
            for (let j = 0; j < this.stacks; j++) {
                const a = i * vertsPerSlice + j;
                const b = (i + 1) * vertsPerSlice + j;
                const c = b + 1;
                const d = a + 1;

                // Front face (counter-clockwise)
                this.indices.push(a, b, c);
                this.indices.push(a, c, d);

                // Back face (clockwise — reversed)
                this.indices.push(a, c, b);
                this.indices.push(a, d, c);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    updateBuffers(complexity) {
        // Optional: dynamic update of slices/stacks
    }
}
