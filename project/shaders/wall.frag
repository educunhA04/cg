#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vBrickDepth;

uniform vec4 uBuildingColor;
uniform sampler2D uSampler2;

void main() {
    // Sample brick pattern
    vec4 brickPattern = texture2D(uSampler2, vTextureCoord);
    
    // Use the building's original color as base - but DARKER
    vec3 baseColor = uBuildingColor.rgb * 0.7; // Start much darker
    
    // INVERT the brick logic - darker texture areas = bricks, lighter = mortar
    float brickMask = 1.0 - brickPattern.r; // Invert texture
    
    // Create horizontal mortar pattern
    float horizontalMortar = sin(vTextureCoord.y * 3.14159 * 4.0);
    horizontalMortar = 1.0 - smoothstep(-0.2, 0.2, horizontalMortar); // Invert
    
    // Combine masks - darker areas are bricks
    float finalBrickMask = brickMask * horizontalMortar;
    
    // DARKER brick and mortar colors
    vec3 brickColor = baseColor * 0.9;  // Slightly darker bricks
    vec3 mortarColor = baseColor * 0.5; // Much darker mortar
    
    // Mix between dark mortar and slightly less dark bricks
    vec3 finalColor = mix(mortarColor, brickColor, finalBrickMask);
    
    // MINIMAL lighting - don't add brightness, just subtle variation
    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.8));
    float lighting = 0.8 + 0.2 * max(0.0, dot(normalize(vNormal), lightDir));
    
    // Apply lighting conservatively
    finalColor *= lighting;
    
    gl_FragColor = vec4(finalColor, uBuildingColor.a);
}
