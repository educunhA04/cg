import { CGFobject } from '../lib/CGF.js';

export class MySphere extends CGFobject {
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
        this.texCoords = [];

        this.PI_2 = Math.PI / 2;
        this.sliceStep = (2 * Math.PI) / this.slices;
        this.stackStep = this.PI_2 / this.stacks;

        this.generateVerticesAndNormals();
        this.generateIndices();

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    generateVerticesAndNormals() {
        const totalLayers = 2 * this.stacks + 1;

        for (let col = 0; col <= this.slices; col++) {
            const phi = col * this.sliceStep;

            // Top pole
            this.vertices.push(0, 1, 0);
            this.normals.push(0, 1, 0);
            this.texCoords.push(col / this.slices, 0);

            for (let row = 1; row < totalLayers - 1; row++) {
                const theta = row * this.stackStep;
                const x = Math.sin(theta) * Math.sin(phi);
                const y = Math.cos(theta);
                const z = Math.sin(theta) * Math.cos(phi);

                this.vertices.push(x, y, z);
                this.normals.push(x, y, z);
                this.texCoords.push(col / this.slices, row / (totalLayers - 1));
            }

            // Bottom pole
            this.vertices.push(0, -1, 0);
            this.normals.push(0, -1, 0);
            this.texCoords.push(col / this.slices, 1);
        }
    }

    generateIndices() {
        const rowLength = 2 * this.stacks + 1;

        for (let col = 1; col <= this.slices; col++) {
            const prevColOffset = (col - 1) * rowLength;
            const currColOffset = col * rowLength;

            // Top cap
            this.indices.push(
                prevColOffset, 
                prevColOffset + 1, 
                currColOffset + 1
            );

            // Intermediate quads
            for (let row = 1; row < rowLength - 2; row++) {
                const a = currColOffset + row;
                const b = a + 1;
                const c = a - rowLength;
                const d = c + 1;

                this.indices.push(a, c, b);
                this.indices.push(c, d, b);
            }

            // Bottom cap
            const lastA = currColOffset + rowLength - 2;
            const lastC = lastA - rowLength;
            this.indices.push(lastA, lastC, lastA + 1);
        }
    }
}
