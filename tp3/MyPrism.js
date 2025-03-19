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
        const zStep = 1 / this.stacks;
        let index = 0;
        
        // Para cada face lateral do prisma
        for (let i = 0; i < this.slices; i++) {
            let currentAngle = i * angleStep;
            let nextAngle = (i + 1) * angleStep;
            
            // Coordenadas dos vértices na base para os dois lados desta face
            let x1 = Math.cos(currentAngle);
            let y1 = Math.sin(currentAngle);
            let x2 = Math.cos(nextAngle);
            let y2 = Math.sin(nextAngle);
            
            // Para cada divisão (stack) na direção Z
            for (let j = 0; j < this.stacks; j++) {
                let zLower = j * zStep;
                let zUpper = (j + 1) * zStep;
                
                // Definimos os quatro vértices do quad:
                // p0: canto inferior esquerdo, p1: inferior direito,
                // p2: canto superior esquerdo, p3: superior direito.
                let p0 = [x1, y1, zLower];
                let p1 = [x2, y2, zLower];
                let p2 = [x1, y1, zUpper];
                let p3 = [x2, y2, zUpper];
                
                // Calcula a normal do quad usando o produto vetorial de (p1-p0) e (p2-p0)
                let v1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
                let v2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
                let normal = this.normalize(this.cross(v1, v2));
                
                // Adiciona os vértices
                this.vertices.push(...p0, ...p1, ...p2, ...p3);
                // A mesma normal para os 4 vértices deste quad
                this.normals.push(...normal, ...normal, ...normal, ...normal);
                
                // Define os índices dos triângulos (winding order correto)
                this.indices.push(index, index + 1, index + 3);
                this.indices.push(index, index + 3, index + 2);
                index += 4;
            }
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    // Calcula o produto vetorial entre v1 e v2
    cross(v1, v2) {
        return [
            v1[1] * v2[2] - v1[2] * v2[1],
            v1[2] * v2[0] - v1[0] * v2[2],
            v1[0] * v2[1] - v1[1] * v2[0]
        ];
    }
    
    // Normaliza o vetor v
    normalize(v) {
        const len = Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]);
        if (len === 0) return [0, 0, 0];
        return [v[0]/len, v[1]/len, v[2]/len];
    }
    
    updateBuffers(complexity) {
        // Atualização opcional dos buffers
    }
    
    // Método para desenhar as normais (linha para cada vértice)
    displayNormals() {
        const gl = this.scene.gl;
        const normalLines = [];
        const scale = 0.2; // fator de escala para visualizar as normais
        
        // Para cada vértice, cria um segmento de reta que parte do vértice e vai na direção da sua normal
        for (let i = 0; i < this.vertices.length; i += 3) {
            const x = this.vertices[i];
            const y = this.vertices[i+1];
            const z = this.vertices[i+2];
            const nx = this.normals[i];
            const ny = this.normals[i+1];
            const nz = this.normals[i+2];
            // Ponto inicial: o próprio vértice
            normalLines.push(x, y, z);
            // Ponto final: vértice + (normal * scale)
            normalLines.push(x + nx * scale, y + ny * scale, z + nz * scale);
        }
        
        // Cria um buffer temporário para as linhas
        const normalBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normalLines), gl.STATIC_DRAW);
        
        // Ativa o atributo de posição – isto depende da implementação do shader na sua cena.
        // Supondo que o atributo de posição é "aVertexPosition" e que você pode acessá-lo via this.scene.shader...
        // Se estiver a usar um shader custom, adapte conforme necessário.
        gl.enableVertexAttribArray(this.scene.shader.attributes.aVertexPosition);
        gl.vertexAttribPointer(this.scene.shader.attributes.aVertexPosition, 3, gl.FLOAT, false, 0, 0);
        
        // Se o shader permitir definir cor uniformemente, defina uma cor (por exemplo, vermelho) para os segmentos das normais.
        // Exemplo: this.scene.shader.setUniform("uColor", [1.0, 0.0, 0.0, 1.0]);
        // Caso contrário, poderá precisar de um shader simples de linhas.
        
        // Desenha as linhas
        gl.drawArrays(gl.LINES, 0, normalLines.length / 3);
        
        // Limpa
        gl.deleteBuffer(normalBuffer);
    }
}
