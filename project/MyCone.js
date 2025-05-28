import {CGFobject} from '../lib/CGF.js';
/**
* MyCone
* @constructor
 * @param scene - Reference to MyScene object
 * @param slices - number of divisions around the Y axis
 * @param stacks - number of divisions along the Y axis
*/
export class MyCone extends CGFobject {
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

        var ang = 0;
        var alphaAng = 2*Math.PI/this.slices;

        // Side vertices and normals
        for(var i = 0; i < this.slices; i++){
            // Side vertices
            this.vertices.push(Math.cos(ang), 0, -Math.sin(ang));
            
            // Side normals (pointing outwards)
            // For a cone, the normal at the base should be at a 45-degree angle
            const normalLength = Math.sqrt(2)/2;
            this.normals.push(Math.cos(ang), normalLength, -Math.sin(ang));
            
            // Texture coordinates
            this.texCoords.push(i/this.slices, 1);
            
            ang += alphaAng;
        }
        
        // Apex vertex (top point of the cone)
        this.vertices.push(0, 1, 0);
        this.normals.push(0, 1, 0);
        this.texCoords.push(0.5, 0);
        
        // Side indices (triangles connecting base to apex)
        for(var i = 0; i < this.slices; i++){
            this.indices.push(i, (i+1) % this.slices, this.slices);
        }
        
        // Base vertices and normals
        const baseCenterIndex = this.slices + 1; // Index of base center vertex
        this.vertices.push(0, 0, 0); // Base center
        this.normals.push(0, -1, 0); // Pointing downward
        this.texCoords.push(0.5, 0.5);
        
        ang = 0;
        for(var i = 0; i < this.slices; i++){
            // Reuse the base vertices we already created for the sides
            // Just need to add the base normals (pointing downward)
            this.normals.push(0, -1, 0);
            
            // Base texture coordinates
            this.texCoords.push(0.5 + 0.5 * Math.cos(ang), 0.5 + 0.5 * Math.sin(ang));
            
            ang += alphaAng;
        }
        
        // Base indices (triangles for the circular base)
        for(var i = 0; i < this.slices; i++){
            this.indices.push(
                baseCenterIndex, 
                (i+1) % this.slices, 
                i
            );
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    /**
     * Called when user interacts with GUI to change object's complexity.
     * @param {integer} complexity - changes number of slices
     */
    updateBuffers(complexity){
        this.slices = 3 + Math.round(9 * complexity); //complexity varies 0-1, so slices varies 3-12

        // reinitialize buffers
        this.initBuffers();
        this.initNormalVizBuffers();
    }
}