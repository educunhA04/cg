import { CGFobject } from '../lib/CGF.js';

export class MySphere extends CGFobject {
    constructor(scene, slices, stacks, invert = false) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.invert = invert;  // Parameter to invert the faces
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
            // If inverted, invert the normal
            this.normals.push(0, this.invert ? -1 : 1, 0);
            this.texCoords.push(col / this.slices, 0);

            for (let row = 1; row < totalLayers - 1; row++) {
                const theta = row * this.stackStep;
                const x = Math.sin(theta) * Math.sin(phi);
                const y = Math.cos(theta);
                const z = Math.sin(theta) * Math.cos(phi);

                this.vertices.push(x, y, z);
                // Invert the normal if needed
                if (this.invert)
                    this.normals.push(-x, -y, -z);
                else 
                    this.normals.push(x, y, z);
                this.texCoords.push(col / this.slices, row / (totalLayers - 1));
            }

            // Bottom pole
            this.vertices.push(0, -1, 0);
            this.normals.push(0, this.invert ? 1 : -1, 0);
            this.texCoords.push(col / this.slices, 1);
        }
    }

    generateIndices() {
        const rowLength = 2 * this.stacks + 1;

        for (let col = 1; col <= this.slices; col++) {
            const prevColOffset = (col - 1) * rowLength;
            const currColOffset = col * rowLength;

            // Top cap
            if (this.invert)
                this.indices.push(prevColOffset, currColOffset + 1, prevColOffset + 1);
            else
                this.indices.push(prevColOffset, prevColOffset + 1, currColOffset + 1);

            // Intermediate quads
            for (let row = 1; row < rowLength - 2; row++) {
                const a = currColOffset + row;
                const b = a + 1;
                const c = a - rowLength;
                const d = c + 1;

                if (this.invert) {
                    // Invert the order: (a, b, c) instead of (a, c, b)
                    this.indices.push(a, b, c);
                    // Second triangle inverted: (c, b, d) instead of (c, d, b)
                    this.indices.push(c, b, d);
                } else {
                    this.indices.push(a, c, b);
                    this.indices.push(c, d, b);
                }
            }

            // Bottom cap
            const lastA = currColOffset + rowLength - 2;
            const lastC = lastA - rowLength;
            if (this.invert)
                this.indices.push(lastA, lastA + 1, lastC);
            else
                this.indices.push(lastA, lastC, lastA + 1);
        }
    }
}
