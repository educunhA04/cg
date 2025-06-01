import { CGFobject } from '../lib/CGF.js';
import { MyTree } from './MyTree.js';

/**
 * MyForest - Generates and manages a realistic forest environment
 * 
 * Features:
 * - Procedural tree generation with anti-overlap algorithms
 * - Natural clustering patterns for realistic distribution
 * - Varied tree parameters (size, color, tilt) for diversity
 * - Configurable density and area coverage
 * - Efficient collision detection for proper tree spacing
 */
export class MyForest extends CGFobject {
    /**
     * @param {CGFscene} scene - The CGF scene instance
     * @param {number} rows - Grid rows for initial layout (legacy parameter)
     * @param {number} cols - Grid columns for initial layout (legacy parameter) 
     * @param {number} areaWidth - Total width of forest area
     * @param {number} areaDepth - Total depth of forest area
     * @param {number} numoftrees - Target number of trees to generate
     */
    constructor(scene, rows, cols, areaWidth, areaDepth, numoftrees) {
        super(scene);
        this.rows = rows;
        this.cols = cols;
        this.areaWidth = areaWidth;
        this.areaDepth = areaDepth;
        this.numTrees = numoftrees;
        this.trees = []; // Array to store tree objects with positions
        
        // Generate the forest with realistic distribution
        this.generateForest();
    }

    /**
     * Generate forest with realistic tree distribution
     * Uses anti-overlap algorithms and clustering for natural appearance
     */
    generateForest() {
        const minDistance = 1.5; // Minimum distance between trees to prevent overlap
        const maxAttempts = 100; // Maximum placement attempts per tree
        
        // Generate main tree distribution with proper spacing
        for (let i = 0; i < this.numTrees; i++) {
            let placed = false;
            let attempts = 0;
            
            // Attempt to place tree with proper spacing
            while (!placed && attempts < maxAttempts) {
                attempts++;
                
                // Generate random position within forest area
                const x = (Math.random() - 0.5) * this.areaWidth;
                const z = (Math.random() - 0.5) * this.areaDepth;
                
                // Check distance from all existing trees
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
                
                // Place tree if position is valid or if this is the first tree
                if (validPosition || this.trees.length === 0) {
                    const treeObj = this.createTreeAtPosition(x, z);
                    this.trees.push(treeObj);
                    placed = true;
                }
            }
        }
        
        // Add natural clustering for more realistic forest patterns
        this.createClusters(3, 5); // 3 clusters with 5-8 trees each
    }

    /**
     * Create a tree object with randomized realistic parameters
     * @param {number} x - X position for the tree
     * @param {number} z - Z position for the tree
     * @returns {object} Tree object with tree instance and position data
     */
    createTreeAtPosition(x, z) {
        // Generate realistic tree parameters with natural variation
        const tiltAngle = 5 + Math.random() * 15; // 5-20 degrees tilt
        const tiltAxis = Math.random() > 0.5 ? 'x' : 'z'; // Random tilt direction
        const trunkRadius = 0.2 + Math.random() * 0.3; // 0.2-0.5 trunk radius
        const treeHeight = 3 + Math.random() * 7; // 3-10 units height
        
        // Generate natural green color variation for canopy
        const greenIntensity = 0.3 + Math.random() * 0.5; // Base green component
        const redVariation = Math.random() * 0.1; // Slight red variation
        const blueVariation = Math.random() * 0.1; // Slight blue variation
        const canopyColor = [redVariation, greenIntensity, blueVariation];
        
        // Create tree instance with generated parameters
        const tree = new MyTree(
            this.scene,
            tiltAngle,
            tiltAxis,
            trunkRadius,
            treeHeight,
            canopyColor
        );
        
        // Return tree object with position data
        return {
            tree: tree,
            x: x,
            z: z
        };
    }

    /**
     * Create natural tree clusters for more realistic forest distribution
     * @param {number} numClusters - Number of clusters to create
     * @param {number} treesPerCluster - Base number of trees per cluster
     */
    createClusters(numClusters, treesPerCluster) {
        for (let c = 0; c < numClusters; c++) {
            // Generate cluster center within forest area (avoiding edges)
            const centerX = (Math.random() - 0.5) * this.areaWidth * 0.8;
            const centerZ = (Math.random() - 0.5) * this.areaDepth * 0.8;
            const clusterSize = 3 + Math.random() * 4; // Cluster radius variation
            
            // Determine number of trees in this cluster with variation
            const clusterTreeCount = treesPerCluster + Math.floor(Math.random() * 4);
            
            // Place trees within cluster radius
            for (let t = 0; t < clusterTreeCount; t++) {
                // Generate position within cluster using polar coordinates
                const angle = Math.random() * Math.PI * 2; // Random angle
                const distance = Math.random() * clusterSize; // Random distance from center
                const x = centerX + Math.cos(angle) * distance;
                const z = centerZ + Math.sin(angle) * distance;
                
                // Skip if position is outside forest boundaries
                if (Math.abs(x) > this.areaWidth/2 || Math.abs(z) > this.areaDepth/2) {
                    continue;
                }
                
                // Create and add tree to cluster
                const treeObj = this.createTreeAtPosition(x, z);
                this.trees.push(treeObj);
            }
        }
    }

    /**
     * Display the complete forest by rendering all trees
     */
    display() {
        this.scene.pushMatrix();
        
        // Render each tree at its designated position
        for (const treeObj of this.trees) {
            this.scene.pushMatrix();
            this.scene.translate(treeObj.x, 0, treeObj.z);
            treeObj.tree.display();
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();
    }
}