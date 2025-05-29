import { CGFobject, CGFshader } from '../lib/CGF.js';

export class MyLake extends CGFobject {
    constructor(scene, waterTexture, waterMap) {
        super(scene);
        this.scene = scene;
        this.waterTexture = waterTexture;
        this.waterMap = waterMap;
        
        // Create circular geometry
        this.initBuffers();
        
        // Create improved water shader
        this.waterShader = new CGFshader(scene.gl, "./shaders/water.vert", "./shaders/water.frag");
        this.waterShader.setUniformsValues({ uSampler2: 1 });
        
        this.time = 0;
    }
    
    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];
        
        const slices = 64;
        const baseRadius = 1;
        
        // Center vertex
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);
        
        // Create smooth movie-style lake shape (bean/kidney shaped)
        for (let i = 0; i <= slices; i++) {
            const angle = (2 * Math.PI * i) / slices;
            
            // Create smooth kidney/bean shape like in movies
            let radiusVariation = 1.0;
            
            // Main body variation - creates the bean shape
            radiusVariation *= 0.8 + 0.3 * Math.cos(angle - Math.PI/4);
            
            // Gentle indentation on one side (classic lake shape)
            radiusVariation *= 0.9 + 0.2 * Math.cos(angle * 2 + Math.PI/3);
            
            // Slight elongation
            radiusVariation *= 0.95 + 0.1 * Math.cos(angle + Math.PI/2);
            
            const radius = baseRadius * radiusVariation;
            const x = radius * Math.cos(angle);
            const y = radius * Math.sin(angle);
            
            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push(0.5 + x * 0.5, 0.5 + y * 0.5);
            
            if (i > 0) {
                this.indices.push(0, i, i + 1);
            }
        }
        // Close the lake
        this.indices.push(0, slices, 1);
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    update(deltaTime) {
        this.time += deltaTime;
        // Update shader timeFactor - slower, more realistic waves
        this.waterShader.setUniformsValues({ timeFactor: this.time / 400 % 100 });
    }
    
    display() {
        const s = this.scene;
        
        // Enable blending for transparency
        s.gl.enable(s.gl.BLEND);
        s.gl.blendFunc(s.gl.SRC_ALPHA, s.gl.ONE_MINUS_SRC_ALPHA);
        
        // Bind water textures
        this.waterTexture.bind(0);
        this.waterMap.bind(1);
        
        // Apply water shader
        s.setActiveShader(this.waterShader);
        super.display();
        s.setActiveShader(s.defaultShader);
        
        // Disable blending
        s.gl.disable(s.gl.BLEND);
    }
}