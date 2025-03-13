import { CGFobject } from '../lib/CGF.js';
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
        scene.setDiffuse(0.7, 0.4, 0.0, 1.0); // Azul
        this.triangleBig.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(-Math.PI/4, 0, 0, 1); // Rotação de 90 graus no eixo Z
        scene.translate(-2,0,0);
        scene.setDiffuse(0.3, 0.9, 1.0, 1.0); // Azul
        this.triangleBig.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.rotate(Math.PI/2, 0, 0, 1); // Rotação de 90 graus no eixo Z
        scene.setDiffuse(1.0, 0.6, 0.8, 1.0); // Rosa
        this.triangle.display();    
        scene.popMatrix();


        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(-1,0,0);
        scene.setDiffuse(1.0, 0.0, 0.0, 1.0); // Vermelho
        this.triangleSmall.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        //scene.rotate(Math.PI, 1, 0, 0);
        scene.scale(1, -1, 1); // Inverts the parallelogram vertically
        scene.rotate(3 * Math.PI / 4, 0, 0, 1);
        scene.translate(-6,0,0);
        scene.setDiffuse(1.0, 1.0, 0.0, 1.0); // Amarelo
        this.parallelogram.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(Math.sqrt(2)/2-Math.sqrt(8),Math.sqrt(2)/2+Math.sqrt(8),0);
        scene.rotate(Math.PI/4,0,0,1);
        scene.setDiffuse(0.0, 1.0, 0.0, 1.0); // Verde
        this.diamond.display();
        scene.popMatrix();

        
        scene.pushMatrix();
        scene.translate(3.65, -4.5, 0.05);
        scene.translate(0, -Math.sqrt(2), 0);
        scene.translate(-1,0,0);
        scene.translate(Math.sqrt(2)-Math.sqrt(8),Math.sqrt(2)+Math.sqrt(8),0);
        scene.setDiffuse(0.5, 0.0, 0.5, 1.0); // Roxo
        this.triangleSmall.display();
        scene.popMatrix();

        gl.polygonOffset(0, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL);

        // ---- END Primitive drawing section
    }
}