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
    vBrickDepth = brickDepth; // Pass to fragment shader for lighting
    
    // Convert to displacement (bricks should stick out from mortar)
    float displacement = (brickDepth - 0.5) * 0.08; // Subtle brick relief
    
    // Apply displacement along the normal direction
    vec3 displacedPos = aVertexPosition + aVertexNormal * displacement;
    
    // Calculate modified normal based on brick pattern for better lighting
    vec3 modifiedNormal = aVertexNormal;
    
    // Simple normal perturbation based on brick pattern
    float normalOffset = (brickDepth - 0.5) * 0.3;
    modifiedNormal = normalize(aVertexNormal + normalOffset * 0.1);
    
    // Calculate world position and normal for fragment shader
    vWorldPos = (uMVMatrix * vec4(displacedPos, 1.0)).xyz;
    vNormal = normalize((uNMatrix * vec4(modifiedNormal, 0.0)).xyz);
    
    gl_Position = uPMatrix * uMVMatrix * vec4(displacedPos, 1.0);
}