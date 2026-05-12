class Cube {
    constructor() {
        this.type = 'cube';
        //this.position = [0.0, 0.0, 0.0];
        this.color = [1.0, 1.0, 1.0, 1.0];
        //this.size = 5.0;
        //this.segments = 10;
        this.matrix = new Matrix4();
        this.textureColorWeight = 0;


        this.cubeVerts = new Float32Array([
            // Front
            -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, -0.5,
            -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5,
            // Top
            -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
            -0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5,
            // Back
            -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5,
            -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
            // Left
            -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5,
            -0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, -0.5, -0.5,
            // Right
            0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5,
            0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5,
            // Bottom
            -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5,
            -0.5, -0.5, -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5
        ]);

        this.cubeUvs = new Float32Array([
            // Front
            0, 0, 1, 1, 1, 0,
            0, 0, 0, 1, 1, 1,
            // Top
            0, 0, 0, 1, 1, 1,
            0, 0, 1, 1, 1, 0,
            // Back
            1, 0, 0, 0, 0, 1,
            1, 0, 0, 1, 1, 1,
            // Left
            0, 0, 0, 1, 1, 1,
            0, 0, 1, 1, 1, 0,
            // Right
            0, 0, 0, 1, 1, 1,
            0, 0, 1, 1, 1, 0,
            // Bottom
            0, 1, 1, 0, 1, 1,
            0, 1, 0, 0, 1, 0
        ]);
    }

    render() {
        //get all info from point
        //var xy = this.position
        var rgba = this.color
        //var size = this.size

        // pass the texture number
        gl.uniform1f(u_texColorWeight, this.textureColorWeight);

        // Pass the color of a point to u_FragColor variable
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

        // pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);

        // front of cube
        //drawTriangle3D([0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 0.0, 0.0,])
        drawTriangle3DUV([-0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, -0.5], [0, 0, 1, 1, 1, 0]);
        drawTriangle3DUV([-0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5], [0, 0, 0, 1, 1, 1]);

        // faking light by altering for top
        let shadeVal = .9
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);

        // top of cube
        drawTriangle3DUV([-0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5], [0, 0, 0, 1, 1, 1]);
        drawTriangle3DUV([-0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5], [0, 0, 1, 1, 1, 0]);

        // back of cube
        shadeVal = 0.7;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3DUV([-0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5], [1, 0, 0, 0, 0, 1]);
        drawTriangle3DUV([-0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5], [1, 0, 0, 1, 1, 1]);

        // left of cube
        shadeVal = 0.8;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3DUV([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5], [0, 0, 0, 1, 1, 1]);
        drawTriangle3DUV([-0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, -0.5, -0.5], [0, 0, 1, 1, 1, 0]);

        // right of cube
        shadeVal = 0.6;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3DUV([0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5], [0, 0, 0, 1, 1, 1]);
        drawTriangle3DUV([0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5], [0, 0, 1, 1, 1, 0]);

        // bottom of cube
        shadeVal = 0.5;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3DUV([-0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5], [0, 1, 1, 0, 1, 1]);
        drawTriangle3DUV([-0.5, -0.5, -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5], [0, 1, 0, 0, 1, 0]);
    }


    renderfast() {
        var rgba = this.color
        //var size = this.size

        // pass the texture number
        gl.uniform1f(u_texColorWeight, this.textureColorWeight);

        // Pass the color of a point to u_FragColor variable
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

        // pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements)

        var allverts = [];
        var alluvs = [];

        // front of cube
        allverts = allverts.concat([-0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, -0.5])
        alluvs = alluvs.concat([0, 0, 1, 1, 1, 0]);
        allverts = allverts.concat([-0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5])
        alluvs = alluvs.concat([0, 0, 0, 1, 1, 1]);

        // top of cube
        allverts = allverts.concat([-0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5])
        alluvs = alluvs.concat([0, 0, 0, 1, 1, 1]);
        allverts = allverts.concat([-0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5])
        alluvs = alluvs.concat([0, 0, 1, 1, 1, 0]);

        // back of cube
        allverts = allverts.concat([-0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5])
        alluvs = alluvs.concat([1, 0, 0, 0, 0, 1]);
        allverts = allverts.concat([-0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5])
        alluvs = alluvs.concat([1, 0, 0, 1, 1, 1]);

        // left of cube
        allverts = allverts.concat([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5])
        alluvs = alluvs.concat([0, 0, 0, 1, 1, 1]);
        allverts = allverts.concat([-0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, -0.5, -0.5])
        alluvs = alluvs.concat([0, 0, 1, 1, 1, 0]);

        // right of cube
        allverts = allverts.concat([0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5])
        alluvs = alluvs.concat([0, 0, 0, 1, 1, 1]);
        allverts = allverts.concat([0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5])
        alluvs = alluvs.concat([0, 0, 1, 1, 1, 0]);

        // bottom of cube
        allverts = allverts.concat([-0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5])
        alluvs = alluvs.concat([0, 1, 1, 0, 1, 1]);
        allverts = allverts.concat([-0.5, -0.5, -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5])
        alluvs = alluvs.concat([0, 1, 0, 0, 1, 0]);

        drawTriangle3DUV(allverts, alluvs)
    }




    renderFaster() {
        var rgba = this.color
        //var size = this.size

        // pass the texture number
        gl.uniform1f(u_texColorWeight, this.textureColorWeight);

        // Pass the color of a point to u_FragColor variable
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

        // pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements)

        // render traingles
        drawTriangle3DUV(this.cubeVerts, this.cubeUvs)
    }
}