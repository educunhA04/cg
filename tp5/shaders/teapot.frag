precision mediump float;

uniform float uViewportHeight;

void main(void) {
    if(gl_FragCoord.y > uViewportHeight / 2.0)
        gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0);
    else
        gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0);
}
