import { CGFinterface, dat } from '../lib/CGF.js';

/**
 * MyInterface - GUI controller for the fire fighting helicopter simulation
 * 
 * Provides interactive controls for:
 * - Scene element visibility toggles
 * - Building configuration (floors, windows)
 * - Forest parameters (tree count)
 * - Helicopter speed control
 * - Fire system management
 * - Keyboard input handling
 */
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    /**
     * Initialize the GUI interface with all controls
     * @param {CGFapplication} application - The CGF application instance
     * @returns {boolean} True if initialization successful
     */
    init(application) {
        // Initialize base CGF interface
        super.init(application);

        // Create main GUI panel
        this.gui = new dat.GUI();
        
        // Scene visibility controls
        this.setupSceneControls();
        
        // Building configuration controls
        this.setupBuildingControls();
        
        // Forest environment controls
        this.setupForestControls();
        
        // Helicopter controls
        this.setupHelicopterControls();
        
        // Lake visibility control
        this.setupLakeControls();
        
        // Fire fighting system controls
        this.setupFireControls();
        
        // Initialize keyboard input system
        this.initKeys();

        return true;
    }

    /**
     * Setup basic scene visibility controls
     */
    setupSceneControls() {
        this.gui.add(this.scene, 'showAxis').name('Show Axis');
        this.gui.add(this.scene, 'showPanorama').name('Show Panorama');
        this.gui.add(this.scene, 'showGrass').name('Show Grass');
    }

    /**
     * Setup building configuration controls
     */
    setupBuildingControls() {
        this.gui.add(this.scene, 'showBuilding').name('Show Building');
        
        // Building parameter controls with live updates
        this.gui.add(this.scene, 'sideFloors', 1, 10, 1)
            .name('Floors')
            .onChange(() => {
                this.scene.updateBuilding();
            });
            
        this.gui.add(this.scene, 'windowsPerFloor', 2, 5, 1)
            .name('Windows per floor')
            .onChange(() => {
                this.scene.updateBuilding();
            });
    }

    /**
     * Setup forest environment controls
     */
    setupForestControls() {
        this.gui.add(this.scene, 'showForest').name('Show Forest');
        
        // Tree count control with forest regeneration
        this.gui.add(this.scene, 'numTrees', 1, 100, 5)
            .name('Number of Trees')
            .onChange(() => {
                this.scene.updateForest();
            });
    }

    /**
     * Setup helicopter controls
     */
    setupHelicopterControls() {
        this.gui.add(this.scene, 'showHeli').name('Show Helicopter');
        
        // Speed factor control for helicopter movement
        this.gui.add(this.scene, 'speedFactor', 0.1, 3.0)
            .name('Speed Factor');
    }

    /**
     * Setup lake visibility control
     */
    setupLakeControls() {
        this.gui.add(this.scene, 'showLake').name('Show Lake');
    }

    /**
     * Setup fire fighting system controls
     */
    setupFireControls() {
        this.gui.add(this.scene, 'showFire').name('Show Fire');
        
        // Fire system restart button for testing and resetting
        this.gui.add(this.scene, 'restartFires').name('Restart Fires');
    }

    /**
     * Initialize keyboard input handling system
     * Disables default CGF keyboard processing and sets up custom handling
     */
    initKeys() {
        // Create reference from scene to GUI for key access
        this.scene.gui = this;

        // Disable default CGF keyboard processing
        this.processKeyboard = function () { };

        // Initialize key state tracking array
        this.activeKeys = {};
    }

    /**
     * Handle key press events
     * @param {KeyboardEvent} event - The keyboard event
     */
    processKeyDown(event) {
        // Mark key as active in tracking array
        this.activeKeys[event.code] = true;
    }

    /**
     * Handle key release events
     * @param {KeyboardEvent} event - The keyboard event
     */
    processKeyUp(event) {
        // Mark key as inactive in tracking array
        this.activeKeys[event.code] = false;
    }

    /**
     * Check if a specific key is currently pressed
     * @param {string} keyCode - The key code to check
     * @returns {boolean} True if key is currently pressed
     */
    isKeyPressed(keyCode) {
        return this.activeKeys[keyCode] || false;
    }
}