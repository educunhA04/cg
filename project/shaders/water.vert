attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor;

varying vec2 vTextureCoord;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vTime;

void main() {
    vTextureCoord = aTextureCoord;
    vTime = timeFactor;
    
    // Calculate position from texture coordinates
    float x = vTextureCoord.x;
    float y = vTextureCoord.y;
    
    // Calculate distance from center (0.5, 0.5) for wave falloff
    float distanceFromCenter = length(vec2(x - 0.5, y - 0.5)) * 2.0; // Normalize to 0-1
    
    // Create wave falloff: strong in center, weak at edges
    float waveFalloff = 1.0 - smoothstep(0.3, 1.0, distanceFromCenter);
    waveFalloff = waveFalloff * waveFalloff; // Sharper falloff for more realistic shoreline
    
    // Create realistic lake waves - slower and more gentle like real water
    // Large, slow swells across the lake surface
    float largeWave1 = sin(x * 1.5 + timeFactor * 0.5) * 0.06;
    float largeWave2 = cos(y * 1.2 + timeFactor * 0.4) * 0.05;
    
    // Medium frequency waves for natural variation
    float mediumWave1 = sin((x + y) * 3.0 + timeFactor * 0.8) * 0.03;
    float mediumWave2 = cos((x - y) * 2.5 + timeFactor * 0.6) * 0.025;
    
    // Small ripples for surface detail - very subtle
    float smallRipple1 = sin(x * 6.0 + timeFactor * 1.2) * 0.015;
    float smallRipple2 = cos(y * 7.0 + timeFactor * 1.5) * 0.012;
    float smallRipple3 = sin((x * 4.0 + y * 5.0) + timeFactor * 1.0) * 0.008;
    
    // Gentle cross-pattern waves for more realistic lake movement
    float crossWave1 = sin(x * 2.0 + y * 0.8 + timeFactor * 0.45) * 0.02;
    float crossWave2 = cos(x * 0.8 + y * 2.0 + timeFactor * 0.35) * 0.018;
    
    // Combine all wave components
    float waveHeight = largeWave1 + largeWave2 + 
                      mediumWave1 + mediumWave2 + 
                      smallRipple1 + smallRipple2 + smallRipple3 +
                      crossWave1 + crossWave2;
    
    // INVERT the displacement to make it look like water moving DOWN into troughs
    float totalDisplacement = -waveHeight * waveFalloff;
    
    // Apply vertical displacement to create realistic lake surface
    vec3 displacedPos = aVertexPosition;
    displacedPos.y += totalDisplacement;
    
    // Calculate world position and normal
    vWorldPos = (uMVMatrix * vec4(displacedPos, 1.0)).xyz;
    vNormal = normalize((uNMatrix * vec4(aVertexNormal, 0.0)).xyz);
    
    gl_Position = uPMatrix * uMVMatrix * vec4(displacedPos, 1.0);
}