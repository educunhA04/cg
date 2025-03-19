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
        this.indices = [];
        this.normals = [];

        const angleStep = 2 * Math.PI / this.slices;
        const zStep = 1 / this.stacks;

        // Generate vertices and normals
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleStep;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            for (let j = 0; j <= this.stacks; j++) {
                const z = j * zStep;
                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0); // Normals perpendicular to Z axis (outwards)
            }
        }

        // Generate indices
        for (let i = 0; i < this.slices; i++) {
            for (let j = 0; j < this.stacks; j++) {
                const first = i * (this.stacks + 1) + j;
                const second = (i + 1) * (this.stacks + 1) + j;

                this.indices.push(first, second, second + 1);
                this.indices.push(first, second + 1, first + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    updateBuffers(complexity) {
        // Optional: dynamically update slices/stacks if needed
    }
}
