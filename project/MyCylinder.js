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
        this.texCoords = [];

        const angleStep = 2 * Math.PI / this.slices;
        const zStep = 1 / this.stacks;
        const radius = 0.5; // Raio padrão para as tampas

        // Generate vertices and normals for the side surface
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleStep;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            for (let j = 0; j <= this.stacks; j++) {
                const z = j * zStep;
                // Vertices laterais
                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0);
                this.texCoords.push(i/this.slices, j/this.stacks);
            }
        }

        // Generate vertices for the top cap (z = 1)
        this.vertices.push(0, 0, 1); // Centro da tampa superior
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);
        
        // Generate vertices for the bottom cap (z = 0)
        this.vertices.push(0, 0, 0); // Centro da tampa inferior
        this.normals.push(0, 0, -1);
        this.texCoords.push(0.5, 0.5);

        const centerTopIndex = (this.slices + 1) * (this.stacks + 1);
        const centerBottomIndex = centerTopIndex + 1;
        const vertsPerSlice = this.stacks + 1;

        // Indices for the side surface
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

            // Indices for the top cap (triangles fanning out from center)
            const topVertex = i * vertsPerSlice + this.stacks;
            const nextTopVertex = ((i + 1) % this.slices) * vertsPerSlice + this.stacks;
            this.indices.push(centerTopIndex, topVertex, nextTopVertex);

            // Indices for the bottom cap (triangles fanning out from center)
            const bottomVertex = i * vertsPerSlice;
            const nextBottomVertex = ((i + 1) % this.slices) * vertsPerSlice;
            this.indices.push(centerBottomIndex, nextBottomVertex, bottomVertex);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    updateBuffers(complexity) {
        // Optional: dynamic update of slices/stacks
    }
}