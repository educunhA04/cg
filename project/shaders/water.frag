#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vTime;
uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform float timeFactor;

void main() {
    // Base water texture
    vec4 baseColor = texture2D(uSampler, vTextureCoord);
    
    // Create animated surface ripples using waterMap
    vec2 rippleOffset1 = vec2(vTime * 0.002, vTime * 0.001);
    vec2 rippleOffset2 = vec2(vTime * -0.0015, vTime * 0.003);
    
    // Sample waterMap for surface effects
    vec4 ripple1 = texture2D(uSampler2, vTextureCoord * 2.0 + rippleOffset1);
    vec4 ripple2 = texture2D(uSampler2, vTextureCoord * 1.5 + rippleOffset2);
    
    // Combine ripples for natural water surface variation
    float rippleIntensity = (ripple1.r + ripple2.g - 1.0) * 0.1;
    
    // Add subtle color variation based on ripples
    vec3 finalColor = baseColor.rgb;
    finalColor += rippleIntensity * vec3(0.1, 0.15, 0.2); // Blue tint for water
    
    // Add transparency for realistic water look
    float alpha = baseColor.a * 0.8;
    
    gl_FragColor = vec4(finalColor, alpha);
}