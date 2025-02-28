import { CGFobject } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';
import { MyTriangleBig } from './MyTriangleBig.js';
import { MyTriangleSmall } from './MyTriangleSmall.js';
import { MyParallelogram } from './MyParallelogram.js';
import { MyDiamond } from './MyDiamond.js';

export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.triangle = new MyTriangle(scene);
        this.triangleBig = new MyTriangleBig(scene);
        this.triangleSmall = new MyTriangleSmall(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.diamond = new MyDiamond(scene);
    }

    display() {
        // ---- BEGIN Primitive drawing section

        this.pushMatrix();
        this.translate(0, -Math.sqrt(2), 0);
        this.rotate(Math.PI/4, 0, 0, 1); // Rotação de 90 graus no eixo Z
        this.translate(2,0,0);    
        this.setDiffuse(1.0, 0.5, 0.0, 1.0); // Laranja
        this.triangleBig.display();
        this.popMatrix();

        this.pushMatrix();
        this.translate(0, -Math.sqrt(2), 0);
        this.rotate(-Math.PI/4, 0, 0, 1); // Rotação de 90 graus no eixo Z
        this.translate(-2,0,0);
        this.setDiffuse(0.3, 0.9, 1.0, 1.0); // Azul
        this.triangleBig.display();
        this.popMatrix();

        this.pushMatrix();
        this.translate(0, -Math.sqrt(2), 0);
        this.rotate(Math.PI/2, 0, 0, 1); // Rotação de 90 graus no eixo Z
        this.setDiffuse(1.0, 0.6, 0.8, 1.0); // Rosa
        this.triangle.display();    
        this.popMatrix();


        this.pushMatrix();
        this.translate(0, -Math.sqrt(2), 0);
        this.translate(-1,0,0);
        this.setDiffuse(1.0, 0.0, 0.0, 1.0); // Vermelho
        this.triangleSmall.display();
        this.popMatrix();

        this.pushMatrix();
        this.translate(0, -Math.sqrt(2), 0);
        //this.rotate(Math.PI, 1, 0, 0);
        this.scale(1, -1, 1); // Inverts the parallelogram vertically
        this.rotate(3 * Math.PI / 4, 0, 0, 1);
        this.translate(-6,0,0);
        this.setDiffuse(1.0, 1.0, 0.0, 1.0); // Amarelo
        this.parallelogram.display();
        this.popMatrix();

        this.pushMatrix();
        this.translate(0, -Math.sqrt(2), 0);
        this.translate(Math.sqrt(2)/2-Math.sqrt(8),Math.sqrt(2)/2+Math.sqrt(8),0);
        this.rotate(Math.PI/4,0,0,1);
        this.setDiffuse(0.0, 1.0, 0.0, 1.0); // Verde
        this.diamond.display();
        this.popMatrix();

        
        this.pushMatrix();
        this.translate(0, -Math.sqrt(2), 0);
        this.translate(-1,0,0);
        this.translate(Math.sqrt(2)-Math.sqrt(8),Math.sqrt(2)+Math.sqrt(8),0);
        this.setDiffuse(0.5, 0.0, 0.5, 1.0); // Roxo
        this.triangleSmall.display();
        this.popMatrix();

        // ---- END Primitive drawing section
    }
}