class Camera {
    constructor() {
        this.type = 'camera';
        this.fov = 60;
        this.eye = new Vector3([0, 0, 3]);
        this.at = new Vector3([0, 0, -1]);
        this.up = new Vector3([0, 1, 0]);
        this.viewMatrix = new Matrix4();
        this.projectionMatrix = new Matrix4();
        //this.applyCameraVariables();
    }

    applyCameraVariables() {
        // pass the projection matrix
        this.projectionMatrix.setPerspective(60, canvas.width / canvas.height, .1, 1000)
        gl.uniformMatrix4fv(u_ProjectionMatrix, false, this.projectionMatrix.elements);

        // pass the view matrix
        this.viewMatrix.setLookAt(this.eye.elements[0], this.eye.elements[1], this.eye.elements[2], this.at.elements[0], this.at.elements[1], this.at.elements[2], this.up.elements[0], this.up.elements[1], this.up.elements[2]) // (eye, at, up)
        gl.uniformMatrix4fv(u_ViewMatrix, false, this.viewMatrix.elements);
    }

    // turns camera "amount" degreese in radians
    pan(amount) {
        // get the d vector
        let d = new Vector3();
        d.set(this.at);
        d.sub(this.eye);

        // get x and z
        let x = d.elements[0];
        let z = d.elements[2];

        // clac radius and theta
        let r = Math.sqrt(x * x + z * z);
        let theta = Math.atan2(z, x);

        // add angle
        theta += amount;

        // calc new at pos
        this.at.elements[0] = this.eye.elements[0] + r * Math.cos(theta);
        this.at.elements[2] = this.eye.elements[2] + r * Math.sin(theta);
    }

    tilt(amount) {
        // d
        let d = new Vector3();
        d.set(this.at);
        d.sub(this.eye);

        // right vec
        let right = Vector3.cross(d, this.up);
        right.normalize();

        // rotation matix for tilt
        let tempMat = new Matrix4();
        tempMat.setRotate(amount, right.elements[0], right.elements[1], right.elements[2]);

        // rotate d
        let d_rotated = tempMat.multiplyVector3(d);

        // update at by relation to eye
        this.at.set(this.eye);
        this.at.add(d_rotated);
    }

    // moves camera forward by amount
    moveForward(amount) {

        // get vector d by subracting eye from at (d is vector from "eye" pointing at "at")
        let d = new Vector3();
        d.set(this.at);
        d = d.sub(this.eye);

        // make d specified amount
        d = d.normalize();
        d = d.mul(amount);

        // we like to move it move it
        this.eye = this.eye.add(d);
        this.at = this.at.add(d);

        // update
        this.applyCameraVariables();
    }

    // moves camera backward by amount
    moveBackwards(amount) {

        // get vector d by subracting eye from at (d is vector from "eye" pointing at "at")
        let d = new Vector3();
        d.set(this.eye);
        d = d.sub(this.at);

        // make d specified amount
        d = d.normalize();
        d = d.mul(amount);

        // we like to move it move it
        this.eye = this.eye.add(d);
        this.at = this.at.add(d);

        // update
        this.applyCameraVariables();
    }

    // moves camera left by amount
    moveLeft(amount) {
        // get vector d by subracting eye from at (d is vector from "eye" pointing at "at")
        let d = new Vector3();
        d.set(this.at);
        d = d.sub(this.eye);
        d = d.normalize();

        // get left vector (l = d cross product with up)
        let l = Vector3.cross(d, this.up);
        l = l.mul(amount);

        // apply
        this.eye = this.eye.add(l);
        this.at = this.at.add(l);

        // update
        this.applyCameraVariables();
    }

    // moves camera right by amount
    moveRight(amount) {
        // get vector d by subracting eye from at (d is vector from "eye" pointing at "at")
        let d = new Vector3();
        d.set(this.eye);
        d = d.sub(this.at);
        d = d.normalize();

        // get left vector (l = d cross product with up)
        let r = Vector3.cross(d, this.up);
        r = r.mul(amount);

        // apply
        this.eye = this.eye.add(r);
        this.at = this.at.add(r);

        // update
        this.applyCameraVariables();
    }
}
