attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;  // Unused in the new effect, but kept if needed elsewhere.
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float timeFactor;
uniform float normScale;

varying vec2 vTextureCoord;

void main() {
    // Pass the texture coordinate along.
    vTextureCoord = aTextureCoord;
    
    // Compute a horizontal offset along the X-axis using a sine wave.
    float offsetX = normScale * sin(timeFactor);
    vec3 offset = vec3(offsetX, 0.0, 0.0);
    
    // Apply the translation offset to the vertex position.
    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition + offset, 1.0);
}
