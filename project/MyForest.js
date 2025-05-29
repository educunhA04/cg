import { CGFobject } from '../lib/CGF.js';
import { MyTree } from './MyTree.js';

export class MyForest extends CGFobject {
    constructor(scene, rows, cols, areaWidth, areaDepth, numoftrees) {
        super(scene);
        this.rows = rows;
        this.cols = cols;
        this.areaWidth = areaWidth;
        this.areaDepth = areaDepth;
        this.numTrees = numoftrees; // Armazene o número de árvores
        this.trees = [];
        this.generateForest();
    }

    generateForest() {
        const minDistance = 1.5; // Minimum distance between trees to avoid overlap
        const maxAttempts = 100; // Max attempts to place a tree before giving up
        
        // Calculate approximate number of trees based on area density
        const targetTreeCount = Math.floor((this.areaWidth * this.areaDepth) / 10);
        
        for (let i = 0; i < this.numTrees; i++) {
            let placed = false;
            let attempts = 0;
            
            // Keep trying to place the tree until we find a valid position
            while (!placed && attempts < maxAttempts) {
                attempts++;
                
                // Random position within the area
                const x = (Math.random() - 0.5) * this.areaWidth;
                const z = (Math.random() - 0.5) * this.areaDepth;
                
                // Check distance from other trees
                let validPosition = true;
                for (const treeObj of this.trees) {
                    const dx = x - treeObj.x;
                    const dz = z - treeObj.z;
                    const distance = Math.sqrt(dx * dx + dz * dz);
                    
                    if (distance < minDistance) {
                        validPosition = false;
                        break;
                    }
                }
                
                // If position is valid, place the tree
                if (validPosition || this.trees.length === 0) {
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
                        x: x,
                        z: z
                    });
                    
                    placed = true;
                }
            }
        }
        
        // Create some clusters for more natural distribution
        this.createClusters(3, 5); // 3 clusters with 5-8 trees each
    }

    createClusters(numClusters, treesPerCluster) {
        for (let c = 0; c < numClusters; c++) {
            // Random cluster center
            const centerX = (Math.random() - 0.5) * this.areaWidth * 0.8;
            const centerZ = (Math.random() - 0.5) * this.areaDepth * 0.8;
            const clusterSize = 3 + Math.random() * 4; // Cluster radius
            
            // Number of trees in this cluster
            const clusterTreeCount = treesPerCluster + Math.floor(Math.random() * 4);
            
            for (let t = 0; t < clusterTreeCount; t++) {
                // Random position within cluster radius
                const angle = Math.random() * Math.PI * 2;
                const distance = Math.random() * clusterSize;
                const x = centerX + Math.cos(angle) * distance;
                const z = centerZ + Math.sin(angle) * distance;
                
                // Check if position is within bounds
                if (Math.abs(x) > this.areaWidth/2 || Math.abs(z) > this.areaDepth/2) {
                    continue;
                }
                
                // Random tree parameters
                const tiltAngle = 5 + Math.random() * 15;
                const tiltAxis = Math.random() > 0.5 ? 'x' : 'z';
                const trunkRadius = 0.2 + Math.random() * 0.3;
                const treeHeight = 3 + Math.random() * 7;
                
                // Random green color variation
                const greenIntensity = 0.3 + Math.random() * 0.5;
                const redVariation = Math.random() * 0.1;
                const blueVariation = Math.random() * 0.1;
                const canopyColor = [redVariation, greenIntensity, blueVariation];
                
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
                    x: x,
                    z: z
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