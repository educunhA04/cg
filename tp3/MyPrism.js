import { CGFobject } from "../lib/CGF.js";

export class MyPrism extends CGFobject {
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
        // Cada andar terá altura 1/this.stacks (por exemplo, 1/20 se stacks = 20)
        const zStep = 1 / this.stacks;
        let index = 0;
        for (let i = 0; i < this.slices; i++) {
            let currentAngle = i * angleStep;
            let nextAngle = (i + 1) * angleStep;
            let x1 = Math.cos(currentAngle);
            let y1 = Math.sin(currentAngle);
            let x2 = Math.cos(nextAngle);
            let y2 = Math.sin(nextAngle);
            for (let j = 0; j < this.stacks; j++) {
                let zLower = j * zStep;
                let zUpper = (j + 1) * zStep;
                let p0 = [x1, y1, zLower];
                let p1 = [x2, y2, zLower];
                let p2 = [x1, y1, zUpper];
                let p3 = [x2, y2, zUpper];
                let v1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
                let v2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
                let normal = this.normalize(this.cross(v1, v2));
                this.vertices.push(...p0, ...p1, ...p2, ...p3);
                this.normals.push(...normal, ...normal, ...normal, ...normal);
                this.indices.push(index, index + 1, index + 3);
                this.indices.push(index, index + 3, index + 2);
                index += 4;
                this.vertices.push(...p0, ...p1, ...p2, ...p3);
                let invNormal = [-normal[0], -normal[1], -normal[2]];
                this.normals.push(...invNormal, ...invNormal, ...invNormal, ...invNormal);
                this.indices.push(index, index + 3, index + 1);
                this.indices.push(index, index + 2, index + 3);
                index += 4;
            }
        }
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    cross(v1, v2) {
        return [
            v1[1] * v2[2] - v1[2] * v2[1],
            v1[2] * v2[0] - v1[0] * v2[2],
            v1[0] * v2[1] - v1[1] * v2[0]
        ];
    }
    normalize(v) {
        const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        if (len === 0) return [0, 0, 0];
        return [v[0] / len, v[1] / len, v[2] / len];
    }
    updateBuffers(complexity) {
    }
    displayNormals() {
        const gl = this.scene.gl;
        const normalLines = [];
        const scale = 0.2;
        for (let i = 0; i < this.vertices.length; i += 3) {
            const x = this.vertices[i], y = this.vertices[i + 1], z = this.vertices[i + 2];
            const nx = this.normals[i], ny = this.normals[i + 1], nz = this.normals[i + 2];
            normalLines.push(x, y, z);
            normalLines.push(x + nx * scale, y + ny * scale, z + nz * scale);
        }
        const normalBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normalLines), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(this.scene.shader.attributes.aVertexPosition);
        gl.vertexAttribPointer(this.scene.shader.attributes.aVertexPosition, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.LINES, 0, normalLines.length / 3);
        gl.deleteBuffer(normalBuffer);
    }
}
