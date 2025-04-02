precision mediump float;

varying vec4 vPosition;

void main(void) {
    if (vPosition.y > 0.5) {
        gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0);
    } else {
        gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0);
    }
}
