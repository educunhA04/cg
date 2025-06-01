import { CGFobject, CGFappearance } from '../lib/CGF.js';

/**
 * MyWindow - Represents a textured window or door quad for building facades
 * 
 * Features:
 * - Configurable dimensions for different window/door sizes
 * - Automatic texture application with proper UV mapping
 * - Material properties optimized for glass and architectural surfaces
 * - Efficient quad geometry for building integration
 * - Clamp-to-edge texture wrapping to prevent repetition artifacts
 */
export class MyWindow extends CGFobject {
  /**
   * @param {CGFscene} scene - The CGF scene instance
   * @param {number} width - Width of the window/door quad (default: 1)
   * @param {number} height - Height of the window/door quad (default: 1)
   * @param {CGFtexture} texture - Texture to apply to the window/door surface
   */
  constructor(scene, width = 1, height = 1, texture) {
    super(scene);
    this.width = width;
    this.height = height;
    this.texture = texture;

    // Initialize quad geometry
    this.initBuffers();

    // Initialize material properties for architectural surfaces
    this.initializeMaterial();
  }

  /**
   * Initialize quad geometry with proper UV mapping
   */
  initBuffers() {
    // Calculate half-dimensions for centered quad
    const w = this.width * 0.5;
    const h = this.height * 0.5;

    // Define quad vertices (centered at origin)
    this.vertices = [
      -w, -h,  0,  // Bottom-left
       w, -h,  0,  // Bottom-right
       w,  h,  0,  // Top-right
      -w,  h,  0   // Top-left
    ];

    // Define normals (all pointing forward along Z-axis)
    this.normals = [
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
      0, 0, 1
    ];

    // Define texture coordinates for proper UV mapping
    this.texCoords = [
      0, 1,  // Bottom-left
      1, 1,  // Bottom-right
      1, 0,  // Top-right
      0, 0   // Top-left
    ];

    // Define triangle indices for quad (two triangles)
    this.indices = [
      0, 1, 2,  // First triangle
      0, 2, 3   // Second triangle
    ];

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  /**
   * Initialize material properties for window/door surfaces
   */
  initializeMaterial() {
    this.appearance = new CGFappearance(this.scene);
    
    // Set material properties suitable for glass/architectural surfaces
    this.appearance.setAmbient(0.2, 0.2, 0.2, 1);   // Low ambient for subtle base lighting
    this.appearance.setDiffuse(0.8, 0.8, 0.8, 1);   // High diffuse for good texture visibility
    this.appearance.setSpecular(0.1, 0.1, 0.1, 1);  // Low specular for non-reflective appearance
    this.appearance.setShininess(10);                // Low shininess for matte finish
    
    // Apply texture with proper wrapping
    this.appearance.setTexture(this.texture);
    this.appearance.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
  }

  /**
   * Display the window/door quad with applied material and texture
   */
  display() {
    // Apply material properties and texture
    this.appearance.apply();
    
    // Render the quad geometry
    super.display();
  }
}