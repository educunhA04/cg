#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform float timeFactor;

void main() {
    vec2 fragOffset = vec2(timeFactor * 0.005, timeFactor * 0.005);
    vec4 color = texture2D(uSampler, vTextureCoord + fragOffset);
    vec4 filter = texture2D(uSampler2, vec2(0.0, 0.005) + vTextureCoord);
    
    gl_FragColor = color;
}
