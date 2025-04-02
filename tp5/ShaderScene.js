import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from "../lib/CGF.js";
import { Teapot } from "./Teapot.js";
import { MyPlane } from "./MyPlane.js";

/**
 * getStringFromUrl(url)
 * Function to load a text file from a URL (used to display shader sources)
 */
function getStringFromUrl(url) {
    var xmlHttpReq = new XMLHttpRequest();
    xmlHttpReq.open("GET", url, false);
    xmlHttpReq.send();
    return xmlHttpReq.responseText;
}

/**
 * MyScene
 * @constructor
 */
export class ShaderScene extends CGFscene {
    constructor() {
        super();
        this.texture = null;
        this.appearance = null;

        // initial configuration of interface
        this.selectedObject = 0;
        this.wireframe = false;
        this.selectedExampleShader = 0;
        this.showShaderCode = false;

        this.scaleFactor = 16.0;
    }

    init(application) {
        // main initialization
        super.init(application);

        this.initCameras();
        this.initLights();

        this.gl.clearDepth(10000.0);
        this.gl.clearColor(1, 1, 1, 1.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);

        // objects initialization
        this.axis = new CGFaxis(this);
        this.enableTextures(true);

        this.objects = [
            new Teapot(this),
            new MyPlane(this, 50)
        ];

        // Object interface variables
        this.objectList = {
            'Teapot': 0,
            'Plane': 1
        };

        // Materials and textures initialization
        this.appearance = new CGFappearance(this);
        this.appearance.setAmbient(0.3, 0.3, 0.3, 1);
        this.appearance.setDiffuse(0.7, 0.7, 0.7, 1);
        this.appearance.setSpecular(0.0, 0.0, 0.0, 1);
        this.appearance.setShininess(120);

        // Define separate textures:
        // Default texture used for the teapot or other objects.
        this.defaultTexture = new CGFtexture(this, "textures/texture.jpg");
        this.appearance.setTexture(this.defaultTexture);
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');

        // Extra texture (for other shaders that require a second texture).
        this.feupTexture = new CGFtexture(this, "textures/FEUP.jpg");

        // Water effect textures.
        this.waterTexture = new CGFtexture(this, "textures/waterTex.jpg");
        this.waterMap = new CGFtexture(this, "textures/waterMap.jpg");

        // Shaders initialization, including the water shader (at index 10).
        this.testShaders = [
            new CGFshader(this.gl, "shaders/flat.vert", "shaders/flat.frag"),                  // 0
            new CGFshader(this.gl, "shaders/uScale.vert", "shaders/uScale.frag"),              // 1
            new CGFshader(this.gl, "shaders/varying.vert", "shaders/varying.frag"),            // 2
            new CGFshader(this.gl, "shaders/texture1.vert", "shaders/texture1.frag"),          // 3
            new CGFshader(this.gl, "shaders/texture2.vert", "shaders/texture2.frag"),          // 4
            new CGFshader(this.gl, "shaders/texture3.vert", "shaders/texture3.frag"),          // 5
            new CGFshader(this.gl, "shaders/texture3anim.vert", "shaders/texture3anim.frag"),  // 6
            new CGFshader(this.gl, "shaders/texture1.vert", "shaders/sepia.frag"),             // 7
            new CGFshader(this.gl, "shaders/texture1.vert", "shaders/convolution.frag"),       // 8
            new CGFshader(this.gl, "shaders/teapot.vert", "shaders/teapot.frag"),              // 9
            new CGFshader(this.gl, "shaders/water.vert", "shaders/water.frag")                 // 10 (Water shader)
        ];

        // Set uniforms for shaders that require an additional texture.
        this.testShaders[4].setUniformsValues({ uSampler2: 1 });
        this.testShaders[5].setUniformsValues({ uSampler2: 1 });
        this.testShaders[6].setUniformsValues({ uSampler2: 1 });
        this.testShaders[6].setUniformsValues({ timeFactor: 0 });
        this.testShaders[9].setUniformsValues({ uViewportHeight: this.gl.canvas.height });
        let t = performance.now();
        this.testShaders[6].setUniformsValues({ 
            timeFactor: t / 1000.0, 
            normScale: this.scaleFactor 
        });
        // For the water shader, bind waterMap to texture unit 1.
        this.testShaders[10].setUniformsValues({ uSampler2: 1 });

        // Shaders interface variables
        this.shadersList = {
            'Flat Shading': 0,
            'Passing a scale as uniform': 1,
            'Passing a varying parameter from VS -> FS': 2,
            'Simple texturing': 3,
            'Multiple textures in the FS': 4,
            'Multiple textures in VS and FS': 5,
            'Animation example': 6,
            'Sepia': 7,
            'Convolution': 8,
            'Teapot Yellow andBlue': 9,
            'Water': 10
        };

        // Shader code panels references
        this.shadersDiv = document.getElementById("shaders");
        this.vShaderDiv = document.getElementById("vshader");
        this.fShaderDiv = document.getElementById("fshader");

        // Force initial setup of shader code panels
        this.onShaderCodeVizChanged(this.showShaderCode);
        this.onSelectedShaderChanged(this.selectedExampleShader);

        // Set the scene update period (to invoke the update() method every 50ms)
        this.setUpdatePeriod(50);
    };

    // Configure cameras
    initCameras() {
        this.camera = new CGFcamera(0.4, 0.1, 500, vec3.fromValues(20, 20, 100), vec3.fromValues(0, 0, 0));
    };
    
    // Initialize lights
    initLights() {
        if (this.lights.length > 0) {
            this.lights[0].setPosition(0, 0, 10, 1);
            this.lights[0].setAmbient(0.2, 0.2, 0.2, 1);
            this.lights[0].setDiffuse(0.9, 0.9, 1.0, 1);
            this.lights[0].setSpecular(0, 0, 0, 1);
            this.lights[0].enable();
            this.lights[0].update();
        }
    };

    // Interface event handlers

    // Show/hide shader code
    onShaderCodeVizChanged(v) {
        if (v)
            this.shadersDiv.style.display = "block";
        else
            this.shadersDiv.style.display = "none";
    }

    // Called when selected shader changes
    onSelectedShaderChanged(v) {
        // Update shader code panels
        this.vShaderDiv.innerHTML = "<xmp>" + getStringFromUrl(this.testShaders[v].vertexURL) + "</xmp>";
        this.fShaderDiv.innerHTML = "<xmp>" + getStringFromUrl(this.testShaders[v].fragmentURL) + "</xmp>";

        // Update scale factor uniform
        this.onScaleFactorChanged(this.scaleFactor);
    }

    // Called when a new object is selected
    onSelectedObjectChanged(v) {
        // Update wireframe mode when the object changes
        this.onWireframeChanged(this.wireframe);
    }

    // Updates the selected object's wireframe mode
    onWireframeChanged(v) {
        if (v)
            this.objects[this.selectedObject].setLineMode();
        else
            this.objects[this.selectedObject].setFillMode();
    }

    // Called when the scale factor changes on the interface
    onScaleFactorChanged(v) {
        this.testShaders[this.selectedExampleShader].setUniformsValues({ normScale: this.scaleFactor });
    }

    // Called periodically (as per setUpdatePeriod() in init())
    update(t) {
        // Update timeFactor for shaders that use animation.
        if (this.selectedExampleShader == 6)
            this.testShaders[6].setUniformsValues({ timeFactor: t / 100 % 100 });

        if (this.selectedExampleShader == 10)
            this.testShaders[10].setUniformsValues({ timeFactor: t / 100 % 100 });
    }

    // Main display function
    display() {
        // Clear image and depth buffer every time we update the scene.
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        // Initialize Model-View matrix as identity.
        this.updateProjectionMatrix();
        this.loadIdentity();

        // Apply camera transformations.
        this.applyViewMatrix();

        // Update lights.
        this.lights[0].update();

        // Draw axis.
        this.axis.display();

        // Depending on the selected shader, bind the appropriate textures.
        if (this.selectedExampleShader == 10) {
            // For water shader: bind waterTexture to unit 0 and waterMap to unit 1.
            this.waterTexture.bind(0);
            this.waterMap.bind(1);
        } else {
            // For other shaders: apply appearance (defaultTexture bound to unit 0)
            // and bind feupTexture to texture unit 1.
            this.appearance.apply();
            this.feupTexture.bind(1);
        }

        // Activate the selected shader.
        this.setActiveShader(this.testShaders[this.selectedExampleShader]);
        this.pushMatrix();

        // Draw the selected object.
        if (this.selectedObject == 0) {
            // Teapot: scaled and rotated.
            this.pushMatrix();
            this.translate(0, -6, 0);
            this.scale(0.5, 0.5, 0.5);
            this.rotate(-Math.PI / 2, 1, 0, 0);
            this.objects[0].display();
            this.popMatrix();
        } else {
            // Plane.
            this.pushMatrix();
            this.scale(25, 25, 25);
            this.objects[1].display();
            this.popMatrix();
        }

        // Restore default shader (needed for drawing the axis in the next frame).
        this.setActiveShader(this.defaultShader);
    }
}
