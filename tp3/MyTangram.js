import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';
import { MyTriangleBig } from './MyTriangleBig.js';
import { MyTriangleSmall } from './MyTriangleSmall.js';
import { MyParallelogram } from './MyParallelogram.js';
import { MyDiamond } from './MyDiamond.js';

export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
        
        this.triangle = new MyTriangle(scene);
        this.triangleBig = new MyTriangleBig(scene);
        this.triangleSmall = new MyTriangleSmall(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.diamond = new MyDiamond(scene);

        this.initMaterials(scene);
    }
    
    initMaterials(scene) {
        // Purple
        this.materialPurple = new CGFappearance(scene);
        this.materialPurple.setAmbient(128/255, 0, 128/255, 1.0);  // #800080
        this.materialPurple.setDiffuse(128/255, 0, 128/255, 1.0);
        this.materialPurple.setSpecular(1, 1, 1, 1);
        this.materialPurple.setShininess(100);

        // Green
        this.materialGreen = new CGFappearance(scene);
        this.materialGreen.setAmbient(0, 1, 0, 1);                
        this.materialGreen.setDiffuse(0, 1, 0, 1);
        this.materialGreen.setSpecular(1, 1, 1, 1);
        this.materialGreen.setShininess(100);

        // Blue
        this.materialBlue = new CGFappearance(scene);
        this.materialBlue.setAmbient(0, 128/255, 1, 1.0);         
        this.materialBlue.setDiffuse(0, 128/255, 1, 1.0);
        this.materialBlue.setSpecular(1, 1, 1, 1);
        this.materialBlue.setShininess(100);

        // Orange
        this.materialOrange = new CGFappearance(scene);
        this.materialOrange.setAmbient(1, 128/255, 0, 1);        
        this.materialOrange.setDiffuse(1, 128/255, 0, 1);
        this.materialOrange.setSpecular(1, 1, 1, 1);
        this.materialOrange.setShininess(100);

        // Red
        this.materialRed = new CGFappearance(scene);
        this.materialRed.setAmbient(1, 0, 0, 1);                  
        this.materialRed.setDiffuse(1, 0, 0, 1);
        this.materialRed.setSpecular(1, 1, 1, 1);
        this.materialRed.setShininess(100);

        // Pink
        this.materialPink = new CGFappearance(scene);
        this.materialPink.setAmbient(1, 153/255, 204/255, 1);      
        this.materialPink.setDiffuse(1, 153/255, 204/255, 1);
        this.materialPink.setSpecular(1, 1, 1, 1);
        this.materialPink.setShininess(100);

        // Yellow
        this.materialYellow = new CGFappearance(scene);
        this.materialYellow.setAmbient(1, 1, 0, 1);                
        this.materialYellow.setDiffuse(1, 1, 0, 1);
        this.materialYellow.setSpecular(1, 1, 1, 1);
        this.materialYellow.setShininess(100);



        this.materialCustom = new CGFappearance(scene);
        scene.customMaterial = this.materialCustom; 
    }

    display() {
        const scene = this.scene;

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(Math.PI/4, 0, 0, 1);
        scene.translate(2,0,0);    
        this.materialOrange.apply();
        this.triangleBig.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(-Math.PI/4, 0, 0, 1);
        scene.translate(-2,0,0);
        this.materialBlue.apply();
        this.triangleBig.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(Math.PI/2, 0, 0, 1);
        this.materialPink.apply();
        this.triangle.display();    
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(-1,0,0);
        this.materialRed.apply();
        this.triangleSmall.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.scale(1, -1, 1);
        scene.rotate(3 * Math.PI / 4, 0, 0, 1);
        scene.translate(-6,0,0);
        this.materialYellow.apply();
        this.parallelogram.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(Math.sqrt(2)/2-Math.sqrt(8),Math.sqrt(2)/2+Math.sqrt(8),0);
        scene.rotate(Math.PI/4,0,0,1);
        this.materialCustom.apply();
        this.diamond.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(-1,0,0);
        scene.translate(Math.sqrt(2)-Math.sqrt(8),Math.sqrt(2)+Math.sqrt(8),0);
        this.materialPurple.apply();
        this.triangleSmall.display();
        scene.popMatrix();
    }
}
