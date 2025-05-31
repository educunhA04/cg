attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform sampler2D uSampler2;

varying vec2 vTextureCoord;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vBrickDepth;

void main() {
    vTextureCoord = aTextureCoord;
    
    // Sample brick map for displacement
    vec4 brickInfo = texture2D(uSampler2, vTextureCoord);
    
    // Use the red channel for depth displacement
    float brickDepth = brickInfo.r;
    vBrickDepth = brickDepth; // Pass to fragment shader
    
    // MINIMAL displacement to avoid lighting artifacts
    float displacement = (brickDepth - 0.5) * 0.03; // Very subtle
    
    // Apply minimal displacement along the normal direction
    vec3 displacedPos = aVertexPosition + aVertexNormal * displacement;
    
    // Keep normals mostly unchanged to avoid brightness issues
    vec3 modifiedNormal = aVertexNormal;
    
    // Calculate world position and normal for fragment shader
    vWorldPos = (uMVMatrix * vec4(displacedPos, 1.0)).xyz;
    vNormal = normalize((uNMatrix * vec4(modifiedNormal, 0.0)).xyz);
    
    gl_Position = uPMatrix * uMVMatrix * vec4(displacedPos, 1.0);
}
