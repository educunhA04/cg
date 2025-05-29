attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor;
uniform sampler2D uSampler2;

varying vec2 vTextureCoord;
varying vec3 vWorldPos;
varying vec3 vNormal;

void main() {
    vTextureCoord = aTextureCoord;
    
    // Sample water map for height displacement - focus on vertical movement
    vec2 timeOffset1 = vec2(timeFactor * 0.001, timeFactor * 0.0015);
    vec2 timeOffset2 = vec2(timeFactor * -0.0008, timeFactor * 0.0012);
    
    // Sample multiple points from water map for varied height
    float height1 = texture2D(uSampler2, vTextureCoord + timeOffset1).r;
    float height2 = texture2D(uSampler2, vTextureCoord * 0.5 + timeOffset2).g;
    float height3 = texture2D(uSampler2, vTextureCoord * 2.0 + timeOffset1 * 0.5).b;
    
    // Combine heights for realistic water surface variation
    float combinedHeight = (height1 * 0.5 + height2 * 0.3 + height3 * 0.2);
    
    // Convert to height displacement (center around 0)
    float displacement = (combinedHeight - 0.5) * 0.25;
    
    // Add gentle procedural waves for more natural movement
    float proceduralWave = sin(vTextureCoord.x * 8.0 + timeFactor * 0.008) * 0.03;
    proceduralWave += cos(vTextureCoord.y * 6.0 + timeFactor * 0.012) * 0.02;
    proceduralWave += sin((vTextureCoord.x + vTextureCoord.y) * 4.0 + timeFactor * 0.006) * 0.015;
    
    // Total vertical displacement
    float totalDisplacement = displacement + proceduralWave;
    
    // Apply ONLY vertical displacement (Y-axis movement)
    vec3 displacedPos = aVertexPosition;
    displacedPos.y += totalDisplacement; // Direct Y displacement instead of using normal
    
    // Calculate world position and normal for fragment shader
    vWorldPos = (uMVMatrix * vec4(displacedPos, 1.0)).xyz;
    vNormal = normalize((uNMatrix * vec4(aVertexNormal, 0.0)).xyz);
    
    gl_Position = uPMatrix * uMVMatrix * vec4(displacedPos, 1.0);
}