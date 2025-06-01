import { CGFobject } from '../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCone } from './MyCone.js';
import { CGFappearance } from '../lib/CGF.js';
import { CGFtexture } from '../lib/CGF.js';

/**
 * MyTree - Represents a realistic tree with natural variations
 * 
 * Features:
 * - Multi-layer canopy structure for realistic tree shape
 * - Configurable tilt and size parameters for natural variation
 * - Textured trunk and foliage materials
 * - Procedural color variation for forest diversity
 * - Proper proportional scaling between trunk and canopy
 */
export class MyTree extends CGFobject {
  /**
   * @param {CGFscene} scene - The CGF scene instance
   * @param {number} tiltAngle - Tree tilt angle in degrees for natural leaning
   * @param {string} tiltAxis - Axis of tilt ('x' or 'z') for directional leaning
   * @param {number} trunkRadius - Radius of the tree trunk
   * @param {number} treeHeight - Total height of the tree
   * @param {number[]} canopyColor - RGB color array for canopy variation
   */
  constructor(scene, tiltAngle, tiltAxis, trunkRadius, treeHeight, canopyColor) {
    super(scene);
    this.tiltAngle = tiltAngle * Math.PI / 180; // Convert to radians
    this.tiltAxis = tiltAxis;
    this.trunkRadius = trunkRadius;
    this.treeHeight = treeHeight;
    this.canopyColor = canopyColor;

    // Calculate realistic proportions between trunk and canopy
    this.trunkHeight = this.treeHeight * 0.2; // Trunk is 20% of total height
    this.canopyHeight = this.treeHeight * 0.8; // Canopy is 80% of total height

    // Initialize geometric components with proper tessellation
    this.trunk = new MyCylinder(this.scene, 16, 1, true, true);
    this.cones = [];
    
    // Create multiple cone layers for realistic canopy structure
    for (let i = 0; i < 3; i++) {
      this.cones.push(new MyCone(this.scene, 16, 1, true, true));
    }

    // Initialize materials and textures
    this.initializeMaterials();
  }

  /**
   * Initialize materials and textures for tree components
   */
  initializeMaterials() {
    // Trunk material with bark texture
    this.trunkAppearance = new CGFappearance(this.scene);
    this.trunkTexture = new CGFtexture(this.scene, 'images/tronco.png');
    this.trunkAppearance.setTexture(this.trunkTexture);
    this.trunkAppearance.setTextureWrap('REPEAT', 'REPEAT');
    
    // Realistic bark coloring
    this.trunkAppearance.setAmbient(0.55, 0.27, 0.07, 1.0);
    this.trunkAppearance.setDiffuse(0.55, 0.27, 0.07, 1.0);
    this.trunkAppearance.setSpecular(0.2, 0.2, 0.2, 1.0);
    this.trunkAppearance.setShininess(10);
    
    // Canopy material with foliage texture and custom coloring
    this.canopyAppearance = new CGFappearance(this.scene);
    this.canopyAppearance.setAmbient(...this.canopyColor, 1.0);
    this.canopyAppearance.setDiffuse(...this.canopyColor, 1.0);
    this.canopyAppearance.setSpecular(0.1, 0.3, 0.1, 1.0);
    this.canopyAppearance.setShininess(5);
    
    // Apply leaves texture
    this.leavesTexture = new CGFtexture(this.scene, 'images/folhas.png');
    this.canopyAppearance.setTexture(this.leavesTexture);
    this.canopyAppearance.setTextureWrap('REPEAT', 'REPEAT');
  }

  /**
   * Display the complete tree with trunk and multi-layer canopy
   */
  display() {
    this.scene.pushMatrix();
    
    // Position tree slightly below ground level for natural appearance
    this.scene.translate(0, -0.45, 0);

    // Render tree trunk
    this.renderTrunk();
    
    // Render multi-layer canopy
    this.renderCanopy();

    this.scene.popMatrix();
  }

  /**
   * Render the tree trunk with proper scaling and texturing
   */
  renderTrunk() {
    this.scene.pushMatrix();
    
    // Position trunk center vertically
    this.scene.translate(0, this.trunkHeight / 2, 0);
    
    // Rotate to vertical orientation (cylinder is horizontal by default)
    this.scene.rotate(-Math.PI / 2, 1, 0, 0);
    
    // Scale trunk to desired dimensions
    this.scene.scale(this.trunkRadius, this.trunkRadius, this.trunkHeight);
    
    // Apply trunk material and texture
    this.trunkAppearance.apply();
    
    // Render trunk geometry
    this.trunk.display();
    
    this.scene.popMatrix();
  }

  /**
   * Render multi-layer canopy with natural overlapping and variation
   */
  renderCanopy() {
    // Apply canopy material for all layers
    this.canopyAppearance.apply();
    
    const levelHeight = this.canopyHeight / 3; // Height of each canopy layer
    const overlap = 0.2; // Overlap factor for natural layering
    
    // Create three layers of canopy for realistic tree shape
    for (let i = 0; i < 3; i++) {
      this.scene.pushMatrix();
      
      // Calculate vertical position with overlapping
      const yOffset = this.trunkHeight + i * levelHeight * (1 - overlap);
      
      // Calculate radius with tapering effect (smaller towards top)
      const radius = this.trunkRadius * 2 * (1 - i / 3);

      this.scene.translate(0, yOffset, 0);
      
      // Apply progressive tilt to upper layers for natural wind effect
      if (i > 0) {
        const tiltIncrement = this.tiltAngle * (i / 3);
        if (this.tiltAxis === 'x') {
          this.scene.rotate(tiltIncrement, 1, 0, 0);
        } else if (this.tiltAxis === 'z') {
          this.scene.rotate(tiltIncrement, 0, 0, 1);
        }
      }

      // Scale canopy layer with tapering for natural cone shape
      this.scene.scale(radius, levelHeight, radius);
      
      // Render canopy layer
      this.cones[i].display();
      
      this.scene.popMatrix();
    }
  }
}