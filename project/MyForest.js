import { CGFobject } from '../lib/CGF.js';
import { MyTree } from './MyTree.js';

export class MyForest extends CGFobject {
  constructor(scene, rows, cols, areaWidth, areaDepth) {
    super(scene);
    this.rows = rows;
    this.cols = cols;
    this.areaWidth = areaWidth;
    this.areaDepth = areaDepth;
    this.trees = [];
    
    this.generateForest();
  }

  generateForest() {
    // Calculate spacing between trees
    const colSpacing = this.areaWidth / (this.cols + 1);
    const rowSpacing = this.areaDepth / (this.rows + 1);
    
    // Generate each tree with random parameters
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        // Calculate base position (centered in the area)
        const baseX = (col + 1) * colSpacing - this.areaWidth / 2;
        const baseZ = (row + 1) * rowSpacing - this.areaDepth / 2;
        
        // Add random offset (10% of spacing)
        const offsetX = (Math.random() - 0.5) * colSpacing * 0.2;
        const offsetZ = (Math.random() - 0.5) * rowSpacing * 0.2;
        
        // Random tree parameters
        const tiltAngle = 5 + Math.random() * 15; // 5-20 degrees
        const tiltAxis = Math.random() > 0.5 ? 'x' : 'z';
        const trunkRadius = 0.2 + Math.random() * 0.3; // 0.2-0.5
        const treeHeight = 3 + Math.random() * 7; // 3-10 units
        
        // Random green color variation
        const greenIntensity = 0.3 + Math.random() * 0.5;
        const redVariation = Math.random() * 0.1;
        const blueVariation = Math.random() * 0.1;
        const canopyColor = [
          redVariation, 
          greenIntensity, 
          blueVariation
        ];
        
        // Create tree
        const tree = new MyTree(
          this.scene,
          tiltAngle,
          tiltAxis,
          trunkRadius,
          treeHeight,
          canopyColor
        );
        
        // Store tree with its position
        this.trees.push({
          tree: tree,
          x: baseX + offsetX,
          z: baseZ + offsetZ
        });
      }
    }
  }

  display() {
    this.scene.pushMatrix();
    
    for (const treeObj of this.trees) {
      this.scene.pushMatrix();
      this.scene.translate(treeObj.x, 0, treeObj.z);
      treeObj.tree.display();
      this.scene.popMatrix();
    }
    
    this.scene.popMatrix();
  }
}