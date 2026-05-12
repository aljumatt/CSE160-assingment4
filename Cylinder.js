class Cylinder {
    constructor() {
        this.type = 'cylinder';
        this.color = [1.0, 1.0, 1.0, 1.0];
        this.matrix = new Matrix4();
        this.segments = 12;
    }

    render() {
        var rgba = this.color;
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);

        let r = 0.5;  // Radius
        let h = 0.5;  // Half-height (total height = 1.0)

        for (let i = 0; i < this.segments; i++) {
            // Calculate angles for the current slice
            let angle1 = (i / this.segments) * Math.PI * 2;
            let angle2 = ((i + 1) / this.segments) * Math.PI * 2;

            // Coordinates for the top circle
            let x1_t = r * Math.cos(angle1);
            let z1_t = r * Math.sin(angle1);
            let x2_t = r * Math.cos(angle2);
            let z2_t = r * Math.sin(angle2);

            // Coordinates for the bottom circle
            let x1_b = r * Math.cos(angle1);
            let z1_b = r * Math.sin(angle1);
            let x2_b = r * Math.cos(angle2);
            let z2_b = r * Math.sin(angle2);

            // --- Draw Side Walls  ---
            // fake lighting
            let sideShade = 0.8 + 0.2 * Math.cos(angle1);
            gl.uniform4f(u_FragColor, rgba[0] * sideShade, rgba[1] * sideShade, rgba[2] * sideShade, rgba[3]);

            // Triangle 1
            drawTriangle3D([x1_t, h, z1_t, x1_b, -h, z1_b, x2_b, -h, z2_b]);
            // Triangle 2
            drawTriangle3D([x1_t, h, z1_t, x2_b, -h, z2_b, x2_t, h, z2_t]);

            // --- Draw Top Cap ---
            let topShade = 1.0;
            gl.uniform4f(u_FragColor, rgba[0] * topShade, rgba[1] * topShade, rgba[2] * topShade, rgba[3]);
            drawTriangle3D([0, h, 0, x1_t, h, z1_t, x2_t, h, z2_t]);

            // --- Draw Bottom Cap ---
            let bottomShade = 0.6;
            gl.uniform4f(u_FragColor, rgba[0] * bottomShade, rgba[1] * bottomShade, rgba[2] * bottomShade, rgba[3]);
            drawTriangle3D([0, -h, 0, x2_b, -h, z2_b, x1_b, -h, z1_b]);
        }
    }
}