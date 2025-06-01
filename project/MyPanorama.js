import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';

/**
 * MyPanorama - Creates an immersive 360-degree background environment
 * 
 * Features:
 * - Inverted sphere geometry to create seamless interior environment
 * - Camera-locked positioning for consistent background
 * - Emissive material for bright, unshaded background appearance
 * - Automatic texture wrapping and clamping for seamless panorama
 * - Dynamic scaling to maintain proper perspective
 */
export class MyPanorama extends CGFobject {
    /**
     * @param {CGFscene} scene - The CGF scene instance
     * @param {CGFtexture} texture - Panoramic texture image for 360-degree background
     */
    constructor(scene, texture) {
        super(scene);
        this.texture = texture;

        // Initialize panorama material with emissive properties
        this.initializeMaterial();

        // Create inverted sphere geometry for interior panoramic display
        this.sphere = new MySphere(scene, 50, 50, true); // High tessellation for smooth appearance
    }

    /**
     * Initialize material properties for optimal panorama display
     */
    initializeMaterial() {
        this.material = new CGFappearance(this.scene);
        
        // Set full emissive lighting to ensure panorama is always bright
        // This prevents the background from being affected by scene lighting
        this.material.setEmission(1, 1, 1, 1);
        
        // Apply panoramic texture
        this.material.setTexture(this.texture);
        
        // Use clamp-to-edge wrapping to prevent seam artifacts
        this.material.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
    }

    /**
     * Display the panoramic background
     * Automatically positions sphere around camera for consistent background
     */
    display() {
        this.scene.pushMatrix();

        // Lock panorama position to camera for seamless background effect
        // This ensures the background always surrounds the viewer regardless of camera movement
        let cameraPosition = this.scene.camera.position;
        this.scene.translate(cameraPosition[0], cameraPosition[1] - 250, cameraPosition[2]);

        // Scale to large radius to encompass entire scene
        // The large scale ensures panorama appears at infinite distance
        this.scene.scale(400, 400, 400);
        
        // Apply panorama material and render sphere
        this.material.apply();
        this.sphere.display();

        this.scene.popMatrix();
    }
}