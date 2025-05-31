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
    // Sample brick pattern again for additional detail
    vec4 brickPattern = texture2D(uSampler2, vTextureCoord);
    
    // Use the building's original color as base
    vec3 baseColor = uBuildingColor.rgb;
    
    // Add subtle shading variation based on brick depth
    float brickShading = 0.9 + (vBrickDepth - 0.5) * 0.2; // Subtle variation
    
    // Apply brick pattern for mortar lines (darker areas)
    float mortarMask = smoothstep(0.3, 0.5, brickPattern.r); // Creates mortar lines
    vec3 mortarColor = baseColor * 0.85; // Slightly darker for mortar
    
    // Blend between brick and mortar color
    vec3 finalColor = mix(mortarColor, baseColor * brickShading, mortarMask);
    
    // Simple lighting based on normal (to enhance the relief effect)
    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.8)); // Soft directional light
    float lighting = 0.7 + 0.3 * max(0.0, dot(normalize(vNormal), lightDir));
    
    finalColor *= lighting;
    
    gl_FragColor = vec4(finalColor, uBuildingColor.a);
}