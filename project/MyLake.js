import { CGFobject, CGFshader } from '../lib/CGF.js';

export class MyLake extends CGFobject {
    constructor(scene, waterTexture, waterMap) {
        super(scene);
        this.scene = scene;
        this.waterTexture = waterTexture;
        this.waterMap = waterMap;
        
        // Create beautiful lake geometry
        this.initBuffers();
        
        // Create advanced water shader
        this.waterShader = new CGFshader(scene.gl, "./shaders/water.vert", "./shaders/water.frag");
        this.waterShader.setUniformsValues({ uSampler2: 1 });
        
        this.time = 0;
    }
    
    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];
        
        const rings = 32;        // Number of concentric rings
        const slices = 64;       // Number of angular divisions
        const maxRadius = 1.0;
        
        // Center vertex
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);
        
        // Create concentric rings for smooth circular lake
        for (let ring = 1; ring <= rings; ring++) {
            const ringRadius = (ring / rings) * maxRadius;
            
            for (let slice = 0; slice < slices; slice++) {
                const angle = (2 * Math.PI * slice) / slices;
                
                // Create natural lake shape with subtle variations
                let radiusVariation = 1.0;
                
                // Main lake body shape
                radiusVariation *= 0.85 + 0.15 * Math.cos(angle + Math.PI/6);
                
                // Gentle bay indentations
                radiusVariation *= 0.92 + 0.08 * Math.cos(angle * 2.5 + Math.PI/4);
                
                // Slight organic irregularity
                radiusVariation *= 0.96 + 0.04 * Math.sin(angle * 4 + Math.PI/3);
                
                const finalRadius = ringRadius * radiusVariation;
                const x = finalRadius * Math.cos(angle);
                const y = finalRadius * Math.sin(angle);
                
                this.vertices.push(x, y, 0);
                this.normals.push(0, 0, 1);
                
                // Texture coordinates for proper water mapping
                this.texCoords.push(0.5 + x * 0.5, 0.5 + y * 0.5);
            }
        }
        
        // Generate indices for triangular faces
        // Connect center to first ring
        for (let i = 0; i < slices; i++) {
            const next = (i + 1) % slices;
            this.indices.push(0, i + 1, next + 1);
        }
        
        // Connect rings together
        for (let ring = 0; ring < rings - 1; ring++) {
            const currentRingStart = 1 + ring * slices;
            const nextRingStart = 1 + (ring + 1) * slices;
            
            for (let i = 0; i < slices; i++) {
                const next = (i + 1) % slices;
                
                const current = currentRingStart + i;
                const currentNext = currentRingStart + next;
                const outer = nextRingStart + i;
                const outerNext = nextRingStart + next;
                
                // Two triangles per quad
                this.indices.push(current, outer, outerNext);
                this.indices.push(current, outerNext, currentNext);
            }
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    update(deltaTime) {
        this.time += deltaTime;
        // Smooth, continuous time for realistic water animation
        const normalizedTime = this.time * 0.001; // Convert to seconds
        this.waterShader.setUniformsValues({ timeFactor: normalizedTime });
    }
    
    display() {
        const s = this.scene;
        
        // Enhanced rendering setup for beautiful water
        s.gl.enable(s.gl.BLEND);
        s.gl.blendFunc(s.gl.SRC_ALPHA, s.gl.ONE_MINUS_SRC_ALPHA);
        
        // Enable depth testing but allow transparency
        s.gl.enable(s.gl.DEPTH_TEST);
        s.gl.depthMask(false); // Don't write to depth buffer for transparency
        
        // Bind textures
        this.waterTexture.bind(0);   // Surface texture
        this.waterMap.bind(1);       // Normal/displacement map
        
        // Apply advanced water shader
        s.setActiveShader(this.waterShader);
        super.display();
        s.setActiveShader(s.defaultShader);
        
        // Restore rendering state
        s.gl.depthMask(true);
        s.gl.disable(s.gl.BLEND);
    }
}