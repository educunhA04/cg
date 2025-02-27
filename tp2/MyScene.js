import { CGFscene, CGFcamera, CGFaxis } from "../lib/CGF.js";
import { MyDiamond } from "./MyDiamond.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";


/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }
  init(application) {
    super.init(application);
    
    this.initCameras();
    this.initLights();

    //Background color
    this.gl.clearColor(0.0, 0.0, 0.0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    //Initialize scene objects
    this.axis = new CGFaxis(this);
    this.diamond = new MyDiamond(this);
    this.triangle = new MyTriangle(this);
    this.triangleSmall1 = new MyTriangleSmall(this);
    this.triangleBig1 = new MyTriangleBig(this);
    this.triangleSmall2 = new MyTriangleSmall(this);
    this.triangleBig2 = new MyTriangleBig(this);
    this.parallelogram = new MyParallelogram(this);


    this.displayDiamond = true;
    this.displayTriangle = true;
    this.displayTriangleSmall1 = true;
    this.displayTriangleBig1 = true;
    this.displayTriangleSmall2 = true;
    this.displayTriangleBig2 = true;
    this.displayParallelogram = true;


    //Objects connected to MyInterface
    this.displayAxis = true;
    this.scaleFactor = 1;
  }
  initLights() {
    this.lights[0].setPosition(15, 2, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      0.4,
      0.1,
      500,
      vec3.fromValues(15, 15, 15), 
      vec3.fromValues(0, 0, 0)
    );
  }
  setDefaultAppearance() {
    this.setAmbient(0.2, 0.4, 0.8, 1.0);
    this.setDiffuse(0.2, 0.4, 0.8, 1.0);
    this.setSpecular(0.2, 0.4, 0.8, 1.0);
    this.setShininess(10.0);
  }
  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    if (this.displayAxis) this.axis.display();

    this.setDefaultAppearance();

    var sca = [
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
    ];

    this.multMatrix(sca);

    // ---- BEGIN Primitive drawing section
    if (this.displayTriangle) {
      this.pushMatrix();
      this.setAmbient(1.0, 0.4, 0.7, 1.0);
      this.setDiffuse(1.0, 0.4, 0.7, 1.0);
      this.translate(0,-Math.sqrt(8)/2,0);
      this.rotate(90 * Math.PI / 180, 0, 0, 1);
      this.triangle.display();
      this.popMatrix();
    }
    if (this.displayTriangleSmall1) {
      this.pushMatrix();
      this.setAmbient(1.0, 0.0, 0.0, 1.0);
      this.setDiffuse(1.0, 0.0, 0.0, 1.0);
      this.translate(0,-Math.sqrt(8)/2,0);
      this.translate(-1, 0, 0);
      this.triangleSmall2.display();
      this.popMatrix();
    };
    if (this.displayTriangleBig1){
        this.pushMatrix();
        this.setAmbient(1.0, 0.5, 0.0, 1.0);
        this.setDiffuse(1.0, 0.5, 0.0, 1.0);
        this.translate(0,-Math.sqrt(8)/2,0);
        this.rotate(45 * Math.PI / 180, 0, 0, 1);
        this.translate(2, 0, 0);
        this.triangleBig1.display();
        this.popMatrix();
        
    } 
    if (this.displayTriangleBig2){
      this.pushMatrix();
      this.setAmbient(0.0, 0.0, 1.0, 1.0);
      this.setDiffuse(0.0, 0.0, 1.0, 1.0);
      this.translate(0,-Math.sqrt(8)/2,0);
      this.rotate(315 * Math.PI / 180, 0, 0, 1);
      this.translate(-2, 0, 0);
      this.triangleBig2.display();
      this.popMatrix();
    } 
    if (this.displayTriangleSmall2) {
      this.pushMatrix();
      this.setAmbient(0.7, 0.0, 0.7, 1.0);
      this.setDiffuse(0.7, 0.0, 0.7, 1.0);
      this.translate(0,-Math.sqrt(8)/2,0);
      this.translate(-1, 0, 0);
      this.translate((-Math.sqrt(2)),Math.sqrt(2)+2*Math.sqrt(2), 0);
      this.triangleSmall2.display();
      this.popMatrix();
  }
    if (this.displayDiamond){
      this.pushMatrix();
      this.setAmbient(0.0, 1.0, 0.0, 1.0);
      this.setDiffuse(0.0, 1.0, 0.0, 1.0);
      this.translate(0,-Math.sqrt(8)/2,0);
      this.translate((-Math.sqrt(2)*3/2),Math.sqrt(2)/2+2*Math.sqrt(2), 0);
      this.rotate(45 * Math.PI / 180, 0, 0, 1);
      this.diamond.display();
      this.popMatrix();
    }
    if (this.displayParallelogram) {
      this.pushMatrix();
      this.setAmbient(1.0, 1.0, 0.0, 1.0);
      this.setDiffuse(1.0, 1.0, 0.0, 1.0);
      this.translate(0,-Math.sqrt(8)/2,0);
      this.translate(Math.sqrt(2), 0, 0)
      this.translate(0, Math.sqrt(2)*2, 0);
      this.rotate(180 * Math.PI / 180, 0, 1, 0);
      this.rotate(135 * Math.PI / 180, 0, 0, 1);
      this.parallelogram.display();
      this.popMatrix();
    }


    // ---- END Primitive drawing section
  }
}


// Purple


// Green


// Blue


// Orange


// Red


// Yellow

