import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';

export class MyPanorama extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.texture = texture;

        // Creates material with emissive component
        this.material = new CGFappearance(scene);
        this.material.setEmission(1, 1, 1, 1);
        this.material.setTexture(this.texture);
        this.material.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');

        // Creates an inverted sphere
        this.sphere = new MySphere(scene, 50, 50, true);
    }

    display() {
        this.scene.pushMatrix();

        // Centers the sphere at the camera position so it moves with it
        let pos = this.scene.camera.position;
        this.scene.translate(pos[0], pos[1]-250, pos[2]);

        // Scales to a radius of 200 units
        this.scene.scale(400, 400, 400);
        this.material.apply();
        this.sphere.display();

        this.scene.popMatrix();
    }
}
