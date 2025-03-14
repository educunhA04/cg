import { CGFobject } from '../lib/CGF.js';

export class MyPrism extends CGFobject {
    /**
     * @param {CGFscene} scene - The scene to which this object belongs
     * @param {number} slices - Number of prism sides around the circumference
     * @param {number} stacks - Number of subdivisions along the prism’s height (Z axis)
     */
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
        this.texCoords = [];
        this.colors = []; // If you want per-vertex colors (optional)

        const ang = (2 * Math.PI) / this.slices;
        let currentIndex = 0;

        // -----------------------------------
        // 1. Lateral faces (front and back)
        // -----------------------------------
        for (let i = 0; i < this.slices; i++) {
            const alpha     = i * ang;
            const alphaNext = (i + 1) * ang;
            // Mid angle for outward normal
            const midAngle  = alpha + ang / 2.0;
            const nx = Math.cos(midAngle);
            const ny = Math.sin(midAngle);

            const x1 = Math.cos(alpha);
            const y1 = Math.sin(alpha);
            const x2 = Math.cos(alphaNext);
            const y2 = Math.sin(alphaNext);

            for (let j = 0; j < this.stacks; j++) {
                const z1 = j / this.stacks;
                const z2 = (j + 1) / this.stacks;

                // ---- Front face (outward normal) ----
                // Vertex positions
                this.vertices.push(x1, y1, z1); // v0
                this.vertices.push(x2, y2, z1); // v1
                this.vertices.push(x1, y1, z2); // v2
                this.vertices.push(x2, y2, z2); // v3

                // Normals (same for the four corners)
                this.normals.push(nx, ny, 0);
                this.normals.push(nx, ny, 0);
                this.normals.push(nx, ny, 0);
                this.normals.push(nx, ny, 0);

                // Texture coordinates (optional, but typical)
                const s1 = i / this.slices;
                const s2 = (i + 1) / this.slices;
                const t1 = j / this.stacks;
                const t2 = (j + 1) / this.stacks;
                this.texCoords.push(s1, t1);
                this.texCoords.push(s2, t1);
                this.texCoords.push(s1, t2);
                this.texCoords.push(s2, t2);

                // Indices for the front face
                this.indices.push(
                    currentIndex, currentIndex + 2, currentIndex + 1,
                    currentIndex + 1, currentIndex + 2, currentIndex + 3
                );

                // ---- Back face (inward normal) ----
                // Duplicate vertices so we can flip normals
                this.vertices.push(x1, y1, z1); // v0'
                this.vertices.push(x2, y2, z1); // v1'
                this.vertices.push(x1, y1, z2); // v2'
                this.vertices.push(x2, y2, z2); // v3'

                // Inverted normals
                this.normals.push(-nx, -ny, 0);
                this.normals.push(-nx, -ny, 0);
                this.normals.push(-nx, -ny, 0);
                this.normals.push(-nx, -ny, 0);

                // Texture coordinates for back face (could reuse the same)
                this.texCoords.push(s1, t1);
                this.texCoords.push(s2, t1);
                this.texCoords.push(s1, t2);
                this.texCoords.push(s2, t2);

                // Indices for the back face
                this.indices.push(
                    currentIndex + 4, currentIndex + 5, currentIndex + 6,
                    currentIndex + 5, currentIndex + 7, currentIndex + 6
                );

                // We added 8 vertices total for front + back
                currentIndex += 8;
            }
        }

        // -----------------------------------
        // 2. Bottom base (z = 0)
        // -----------------------------------
        const baseCenterBottomIndex = currentIndex;
        // Center vertex
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, -1);
        this.texCoords.push(0.5, 0.5);  // Optional
        currentIndex++;

        // Perimeter vertices
        for (let i = 0; i < this.slices; i++) {
            const angle = i * ang;
            const x = Math.cos(angle);
            const y = Math.sin(angle);
            this.vertices.push(x, y, 0);
            // Normal facing downward
            this.normals.push(0, 0, -1);
            // Optional texture coordinate
            this.texCoords.push((x + 1) / 2, (y + 1) / 2);
            currentIndex++;
        }

        // Indices for bottom base (fan)
        for (let i = 0; i < this.slices; i++) {
            const second = baseCenterBottomIndex + 1 + i;
            const third  = baseCenterBottomIndex + 1 + ((i + 1) % this.slices);
            this.indices.push(baseCenterBottomIndex, third, second);
        }

        // -----------------------------------
        // 3. Top base (z = 1)
        // -----------------------------------
        const baseCenterTopIndex = currentIndex;
        // Center vertex
        this.vertices.push(0, 0, 1);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5); // Optional
        currentIndex++;

        // Perimeter vertices
        for (let i = 0; i < this.slices; i++) {
            const angle = i * ang;
            const x = Math.cos(angle);
            const y = Math.sin(angle);
            this.vertices.push(x, y, 1);
            // Normal facing upward
            this.normals.push(0, 0, 1);
            // Optional texture coordinate
            this.texCoords.push((x + 1) / 2, (y + 1) / 2);
            currentIndex++;
        }

        // Indices for top base (fan)
        for (let i = 0; i < this.slices; i++) {
            const second = baseCenterTopIndex + 1 + i;
            const third  = baseCenterTopIndex + 1 + ((i + 1) % this.slices);
            this.indices.push(baseCenterTopIndex, second, third);
        }

        // -----------------------------------
        // 4. (Optional) Per-vertex colors
        // -----------------------------------
        const numVertices = this.vertices.length / 3;
        for (let i = 0; i < numVertices; i++) {
            // Example: all green
            this.colors.push(0.0, 1.0, 0.0, 1.0);
        }

        // Tell WebGL how to interpret these arrays
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /**
     * Draw the prism (standard display).
     */
    display() {
        const length = 0.2; // how long you want the normal lines

        // Optionally change appearance for normals
        this.scene.pushMatrix();
        this.scene.setDiffuse(1.0, 0.0, 0.0, 1.0); // e.g., bright red lines

        for (let i = 0; i < this.vertices.length; i += 3) {
            const vx = this.vertices[i];
            const vy = this.vertices[i + 1];
            const vz = this.vertices[i + 2];

            const nx = this.normals[i];
            const ny = this.normals[i + 1];
            const nz = this.normals[i + 2];

            // Draw a line from (vx, vy, vz) to (vx + nx*length, vy + ny*length, vz + nz*length)
            // Replace with your own line-drawing routine
            if (this.scene.drawLine) {
                this.scene.drawLine(
                    vx, vy, vz,
                    vx + nx * length, vy + ny * length, vz + nz * length
                );
            }
        }
        super.display();
        this.scene.popMatrix();
    }
}
