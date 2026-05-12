class Cone {
    constructor() {
        this.type = 'cone';
        this.color = [1.0, 1.0, 1.0, 1.0];
        this.matrix = new Matrix4();
        this.segments = 12;
    }

    render() {
        var rgba = this.color;

        // pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);

        let r = 0.5;  // Radius
        let h = 0.5;  // Height

        for (let i = 0; i < this.segments; i++) {
            let angle1 = (i / this.segments) * Math.PI * 2;
            let angle2 = ((i + 1) / this.segments) * Math.PI * 2;

            let x1 = r * Math.cos(angle1);
            let z1 = r * Math.sin(angle1);
            let x2 = r * Math.cos(angle2);
            let z2 = r * Math.sin(angle2);

            // --- Draw the Side Triangle ---
            let t = i / this.segments; // normalized 0 to 1
            let sideShade = 0.85 + 0.1 * Math.sin(t * Math.PI * 2);
            gl.uniform4f(u_FragColor, rgba[0] * sideShade, rgba[1] * sideShade, rgba[2] * sideShade, rgba[3]);

            drawTriangle3D([
                0, h, 0,
                x1, -h, z1,
                x2, -h, z2
            ]);

            // --- Draw the Base Triangle ---
            let baseShade = 0.5;
            gl.uniform4f(u_FragColor, rgba[0] * baseShade, rgba[1] * baseShade, rgba[2] * baseShade, rgba[3]);

            drawTriangle3D([
                0, -h, 0,
                x2, -h, z2,
                x1, -h, z1
            ]);
        }
    }
}