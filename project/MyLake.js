import { CGFobject, CGFshader } from '../lib/CGF.js';

/**
 * MyLake - Represents a realistic water body with advanced shader effects
 * 
 * Features:
 * - Procedurally generated natural lake shape with organic irregularities
 * - Advanced water shader with wave animation and normal mapping
 * - Realistic transparency and reflection effects
 * - Concentric ring geometry for smooth circular form
 * - Time-based animation for dynamic water movement
 */
export class MyLake extends CGFobject {
    /**
     * @param {CGFscene} scene - The CGF scene instance
     * @param {CGFtexture} waterTexture - Surface texture for water appearance
     * @param {CGFtexture} waterMap - Normal/displacement map for wave effects
     */
    constructor(scene, waterTexture, waterMap) {
        super(scene);
        this.scene = scene;
        this.waterTexture = waterTexture;
        this.waterMap = waterMap;
        
        // Generate realistic lake geometry
        this.initBuffers();
        
        // Initialize advanced water shader system
        this.waterShader = new CGFshader(scene.gl, "./shaders/water.vert", "./shaders/water.frag");
        this.waterShader.setUniformsValues({ uSampler2: 1 });
        
        // Animation timing
        this.time = 0;
    }
    
    /**
     * Initialize lake geometry with natural organic shape
     * Creates concentric rings with realistic shoreline variations
     */
    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];
        
        const rings = 32;        // Number of concentric rings for smooth surface
        const slices = 64;       // Angular divisions for circular resolution
        const maxRadius = 1.0;   // Maximum lake radius
        
        // Center vertex for lake geometry
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);
        
        // Generate concentric rings with natural shape variations
        for (let ring = 1; ring <= rings; ring++) {
            const ringRadius = (ring / rings) * maxRadius;
            
            for (let slice = 0; slice < slices; slice++) {
                const angle = (2 * Math.PI * slice) / slices;
                
                // Apply natural lake shape deformations for realism
                let radiusVariation = 1.0;
                
                // Primary lake body shape with gentle undulation
                radiusVariation *= 0.85 + 0.15 * Math.cos(angle + Math.PI/6);
                
                // Secondary bay indentations for natural shoreline
                radiusVariation *= 0.92 + 0.08 * Math.cos(angle * 2.5 + Math.PI/4);
                
                // Tertiary organic irregularity for realistic edges
                radiusVariation *= 0.96 + 0.04 * Math.sin(angle * 4 + Math.PI/3);
                
                // Calculate final vertex position
                const finalRadius = ringRadius * radiusVariation;
                const x = finalRadius * Math.cos(angle);
                const y = finalRadius * Math.sin(angle);
                
                // Add vertex with normal and texture coordinates
                this.vertices.push(x, y, 0);
                this.normals.push(0, 0, 1); // Upward facing normal
                
                // Radial texture mapping for proper water texture application
                this.texCoords.push(0.5 + x * 0.5, 0.5 + y * 0.5);
            }
        }
        
        // Generate triangle indices for lake surface
        
        // Connect center vertex to first ring
        for (let i = 0; i < slices; i++) {
            const next = (i + 1) % slices;
            this.indices.push(0, i + 1, next + 1);
        }
        
        // Connect concentric rings with quad strips
        for (let ring = 0; ring < rings - 1; ring++) {
            const currentRingStart = 1 + ring * slices;
            const nextRingStart = 1 + (ring + 1) * slices;
            
            for (let i = 0; i < slices; i++) {
                const next = (i + 1) % slices;
                
                // Calculate vertex indices for quad
                const current = currentRingStart + i;
                const currentNext = currentRingStart + next;
                const outer = nextRingStart + i;
                const outerNext = nextRingStart + next;
                
                // Split quad into two triangles
                this.indices.push(current, outer, outerNext);
                this.indices.push(current, outerNext, currentNext);
            }
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    /**
     * Update water animation based on elapsed time
     * @param {number} deltaTime - Time elapsed since last update (milliseconds)
     */
    update(deltaTime) {
        this.time += deltaTime;
        
        // Convert to smooth continuous time for realistic water animation
        const normalizedTime = this.time * 0.001; // Convert to seconds
        
        // Update shader time uniform for wave animation
        this.waterShader.setUniformsValues({ timeFactor: normalizedTime });
    }
    
    /**
     * Render the lake with advanced water effects
     */
    display() {
        const s = this.scene;
        
        // Setup enhanced rendering state for realistic water
        s.gl.enable(s.gl.BLEND);
        s.gl.blendFunc(s.gl.SRC_ALPHA, s.gl.ONE_MINUS_SRC_ALPHA);
        
        // Enable depth testing while allowing transparency
        s.gl.enable(s.gl.DEPTH_TEST);
        s.gl.depthMask(false); // Don't write to depth buffer for transparency effects
        
        // Bind textures to appropriate texture units
        this.waterTexture.bind(0);   // Surface texture on unit 0
        this.waterMap.bind(1);       // Normal/displacement map on unit 1
        
        // Apply advanced water shader for realistic effects
        s.setActiveShader(this.waterShader);
        super.display(); // Render lake geometry with shader
        s.setActiveShader(s.defaultShader); // Restore default shader
        
        // Restore previous rendering state
        s.gl.depthMask(true);
        s.gl.disable(s.gl.BLEND);
    }
}