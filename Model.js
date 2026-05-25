class Model {
    constructor(filePath) {
        this.filePath = filePath;
        this.color = [1.0, 1.0, 1.0, 1.0];
        this.matrix = new Matrix4();
        this.isFullyLoaded = false;

        this.getFileContent().then(() => {
            this.vertexBuffer = gl.createBuffer();
            this.normalBuffer = gl.createBuffer();

            if (!this.vertexBuffer || !this.normalBuffer) {
                console.log("Failed to create buffers for", this.filePath);
                return;
            }
        });
    }

    parseModel(fileContent) {
        const lines = fileContent.split("\n");
        const allVertecies = [];
        const allNormals = [];

        const unpackedVerts = [];
        const unpackedNormals = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const tokens = line.split(" ");

            if (tokens == "v") {
                allVertecies.push(parseFloat(tokens), parseFloat(tokens), parseFloat(tokens));
            } else if (tokens == "vn") {
                allNormals.push(parseFloat(tokens), parseFloat(tokens), parseFloat(tokens));
            } else if (tokens == "f") {
                for (const face of [tokens, tokens, tokens]) {
                    const indicies = face.split("//");
                    const vertIndex = (parseInt(indicies) - 1) * 3;
                    const normalIndex = (parseInt(indicies) - 1) * 3;

                    unpackedVerts.push(
                        allVertecies[vertIndex],
                        allVertecies[vertIndex + 1],
                        allVertecies[vertIndex + 2]
                    );

                    unpackedNormals.push(
                        allNormals[normalIndex],
                        allNormals[normalIndex + 1],
                        allNormals[normalIndex + 2]
                    )
                }
            }
        }

        const totalVerticesCount = unpackedVerts.length / 3;
        const dummyUVs = [];
        for (let i = 0; i < totalVerticesCount; i++) {
            dummyUVs.push(0.0, 0.0);
        }

        this.modelData = {
            vertecies: unpackedVerts,
            normals: unpackedNormals,
            uvs: dummyUVs
        }

        this.isFullyLoaded = true;
    }

    render() {

        // check stuff id loaded
        if (!this.isFullyLoaded) return;

        // vertecies

        // normals

        // set uniforms
        gl.uniform1f(u_specularStrength, 0.0);
        gl.uniform1f(u_texColorWeight, 0.0);

        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);
        gl.uniform4fv(u_FragColor, this.color);

        // normal matrix
        let normalMatrix = new Matrix4().setInverseOf(this.matrix);
        normalMatrix.transpose();
        gl.uniformMatrix4fv(u_NormalMatrix, false, normalMatrix.elements);

        drawTriangle3DUVNormal(this.modelData.vertecies, this.modelData.uvs, this.modelData.normals);
    }

    async getFileContent() {
        try {
            const response = await fetch(this.filePath);
            if (!response.ok) throw new Error(`Could not load file "${this.filePath}". Are you sure the file name/path are correct?`);

            const fileContent = await response.text();
            this.parseModel(fileContent);
        } catch (e) {
            throw new Error(`Something went wrong when loading ${this.filePath}. Error: ${e}`);
        }
    }
}