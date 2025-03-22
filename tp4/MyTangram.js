import { CGFobject } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';
import { MyBlueTriangleBig } from './MyBlueTriangleBig.js';
import { MyOrangeTriangleBig } from './MyOrangeTriangleBig.js';
import { MyRedTriangleSmall } from './MyRedTriangleSmall.js';
import { MyPurpleTriangleSmall } from './MyPurpleTriangleSmall.js';
import { MyParallelogram } from './MyParallelogram.js';
import { MyDiamond } from './MyDiamond.js';

export class MyTangram extends CGFobject {

    constructor(scene) {
        super(scene);
        this.initBuffers();
        this.triangle = new MyTriangle(scene);
        this.triangleBlueBig = new MyBlueTriangleBig(scene);
        this.triangleOrangeBig = new MyOrangeTriangleBig(scene);
        this.trianglePurpleSmall = new MyPurpleTriangleSmall(scene);
        this.triangleRedSmall = new MyRedTriangleSmall(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.diamond = new MyDiamond(scene);
    
    }
    
    display() {
        // ---- BEGIN Primitive drawing section
        const gl = this.scene.gl;
        const scene = this.scene;
        
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-2, -2);
        scene.pushMatrix();
        scene.translate(0, 0, 0);  // Ajuste conforme necessário
        scene.rotate(-Math.PI / 2, 1, 0, 0);


        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(Math.PI/4, 0, 0, 1); // Rotação de 90 graus no eixo Z
        scene.translate(2,0,0);    
        this.triangleOrangeBig.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(-Math.PI/4, 0, 0, 1); // Rotação de 90 graus no eixo Z
        scene.translate(-2,0,0);
        this.triangleBlueBig.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(Math.PI/2, 0, 0, 1); // Rotação de 90 graus no eixo Z
        this.triangle.display();    
        scene.popMatrix();


        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(-1,0,0);
        this.triangleRedSmall.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        //scene.rotate(Math.PI, 1, 0, 0);
        scene.scale(1, -1, 1); // Inverts the parallelogram vertically
        scene.rotate(3 * Math.PI / 4, 0, 0, 1);
        scene.translate(-6,0,0);
        this.parallelogram.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(Math.sqrt(2)/2-Math.sqrt(8),Math.sqrt(2)/2+Math.sqrt(8),0);
        scene.rotate(Math.PI/4,0,0,1);
        this.diamond.display();
        scene.popMatrix();

        
        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(-1,0,0);
        scene.translate(Math.sqrt(2)-Math.sqrt(8),Math.sqrt(2)+Math.sqrt(8),0);
        this.trianglePurpleSmall.display();
        scene.popMatrix();

        gl.polygonOffset(0, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL);

        // ---- END Primitive drawing section
    }
}