// Vertex shader program
var VSHADER_SOURCE = `
  precision mediump float;
  attribute vec4 a_Position;
  attribute vec2 a_UV;
  attribute vec3 a_Normal;
  varying vec2 v_UV;
  varying vec3 v_Normal;
  varying vec3 v_VertPos;
  uniform mat4 u_ModelMatrix;
  uniform mat4 u_NormalMatrix;
  uniform mat4 u_GlobalRotateMatrix;
  uniform mat4 u_ViewMatrix;
  uniform mat4 u_ProjectionMatrix;
  void main() {
    gl_Position = u_ProjectionMatrix * u_ViewMatrix * u_GlobalRotateMatrix * u_ModelMatrix * a_Position;
    v_UV = a_UV;
    v_Normal = normalize(vec3(u_NormalMatrix * vec4(a_Normal, 1)));
    v_VertPos = vec3(u_ModelMatrix * a_Position);
  }`;

// Fragment shader program
var FSHADER_SOURCE = `
  precision mediump float;
  varying vec2 v_UV;
  varying vec3 v_Normal;
  uniform vec4 u_FragColor;
  uniform sampler2D u_Sampler0;
  uniform vec3 u_lightPos;
  varying vec3 v_VertPos;
  uniform vec3 u_cameraPos;
  uniform float u_texColorWeight;
  uniform float u_specularStrength;
  uniform bool u_lightOn;
  uniform float u_ambient;
  uniform float u_diffuse;
  uniform float u_specular;
  void main() {
    // --- getting base color of point ---
    if (u_texColorWeight == 2.0){                     // normals debug color
      gl_FragColor = vec4((v_Normal+1.0)/2.0,1.0);

    } else if (u_texColorWeight == 3.0){              // uv debug color
      gl_FragColor = vec4(v_UV, 1.0, 1.0);

    } else if (u_texColorWeight == 1.0) {             // render as texture
      gl_FragColor = texture2D(u_Sampler0, v_UV);

    } else {                                          // render as input color
      gl_FragColor = u_FragColor;
    }

    if (!u_lightOn) {
      return;
    }
    
    // --- lighting ---
    vec3 lightVector = u_lightPos - v_VertPos;
    float r = length(lightVector);
    vec3 L = normalize(lightVector);
    vec3 N = normalize(v_Normal);
    float nDotL = max(dot(N, L), 0.0);

    // --- specular ---
    vec3 R = reflect(-L, N);
    vec3 E = normalize(u_cameraPos - v_VertPos);
    float specular = pow(max(dot(E, R), 0.0), 10.0) * u_specularStrength * u_specular;


    // --- applyging light and specular ---
    vec3 diffuse = vec3(gl_FragColor) * nDotL * u_diffuse;                // arc it like how light does
    vec3 ambient = vec3(gl_FragColor) * u_ambient;                        // enviroments base light
    gl_FragColor = vec4(specular+diffuse+ambient, 1.0);             // apply

  }`;



let canvas;
let gl;
let a_Position;
let a_UV;
let a_Normal;
let u_FragColor;
let u_ModelMatrix;
let u_NormalMatrix;
let u_GlobalRotateMatrix;
let u_ViewMatrix;
let u_ProjectionMatrix;
let u_Sampler0;
let u_lightPos;
let u_cameraPos;
let u_texColorWeight;
let u_specularStrength;
let u_lightOn;
let g_camera;
let u_ambient;
let u_diffuse;
let u_specular;

function setupWebGL() {
  // Retrieve <canvas> element
  canvas = document.getElementById('webgl');

  // Get the rendering context for WebGL
  //gl = getWebGLContext(canvas);
  gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
  //gl = canvas.getContext("webgl", { preserveDrawingBuffer: true })
  if (!gl) {
    console.log('Failed to get the rendering context for WebGL');
    return;
  }

  // enabel depth
  gl.enable(gl.DEPTH_TEST);
}

function connectVariablesToGLSL() {
  // Initialize shaders
  if (!initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE)) {
    console.log('Failed to intialize shaders.');
    return;
  }

  // Get the storage location of a_Position
  a_Position = gl.getAttribLocation(gl.program, 'a_Position');
  if (a_Position < 0) {
    console.log('Failed to get the storage location of a_Position');
    return;
  }

  // Get the storage location of a_UV
  a_UV = gl.getAttribLocation(gl.program, 'a_UV');
  if (a_UV < 0) {
    console.log('Failed to get the storage location of a_UV');
    return;
  }

  // Get the storage location of a_Normal
  a_Normal = gl.getAttribLocation(gl.program, 'a_Normal');
  if (a_Normal < 0) {
    console.log('Failed to get the storage location of a_Normal');
    return;
  }

  // Get the storage location of u_FragColor
  u_FragColor = gl.getUniformLocation(gl.program, 'u_FragColor');
  if (!u_FragColor) {
    console.log('Failed to get the storage location of u_FragColor');
    return;
  }

  // Get the storage location of u_ModelMatrix
  u_ModelMatrix = gl.getUniformLocation(gl.program, 'u_ModelMatrix');
  if (!u_ModelMatrix) {
    console.log('Failed to get the storage location of u_ModelMatrix');
    return;
  }

  // Get the storage location of u_NormalMatrix
  u_NormalMatrix = gl.getUniformLocation(gl.program, 'u_NormalMatrix');
  if (!u_NormalMatrix) {
    console.log('Failed to get the storage location of u_NormalMatrix');
    return;
  }

  // Get the storage location of u_ModelMatrix
  u_GlobalRotateMatrix = gl.getUniformLocation(gl.program, 'u_GlobalRotateMatrix');
  if (!u_GlobalRotateMatrix) {
    console.log('Failed to get the storage location of u_GlobalRotateMatrix');
    return;
  }

  // Get the storage location of u_ViewMatrix
  u_ViewMatrix = gl.getUniformLocation(gl.program, 'u_ViewMatrix');
  if (!u_GlobalRotateMatrix) {
    console.log('Failed to get the storage location of u_ViewMatrix');
    return;
  }

  // Get the storage location of u_ProjectionMatrix
  u_ProjectionMatrix = gl.getUniformLocation(gl.program, 'u_ProjectionMatrix');
  if (!u_GlobalRotateMatrix) {
    console.log('Failed to get the storage location of u_ProjectionMatrix');
    return;
  }

  // get the storage location of u_sampler
  u_Sampler0 = gl.getUniformLocation(gl.program, 'u_Sampler0');
  if (!u_Sampler0) {
    console.log('failed to get storage location of u_Sampler0')
    return false;
  }

  // get the storage location of u_lightPos
  u_lightPos = gl.getUniformLocation(gl.program, 'u_lightPos');
  if (!u_lightPos) {
    console.log('failed to get storage location of u_lightPos')
    return false;
  }

  // get the storage location of u_cameraPos
  u_cameraPos = gl.getUniformLocation(gl.program, 'u_cameraPos');
  if (!u_cameraPos) {
    console.log('failed to get storage location of u_cameraPos')
    return false;
  }

  // get the storage location of u_texColorWeight
  u_texColorWeight = gl.getUniformLocation(gl.program, 'u_texColorWeight');
  if (!u_texColorWeight) {
    console.log('failed to get storage location of u_texColorWeight')
    return false;
  }

  // get the storage location of u_specularStrength
  u_specularStrength = gl.getUniformLocation(gl.program, 'u_specularStrength');
  if (!u_specularStrength) {
    console.log('failed to get storage location of u_specularStrength')
    return false;
  }

  // get the storage location of u_lightOn
  u_lightOn = gl.getUniformLocation(gl.program, 'u_lightOn');
  if (!u_lightOn) {
    console.log('failed to get storage location of u_lightOn')
    return false;
  }

  // get the storage location of u_ambient
  u_ambient = gl.getUniformLocation(gl.program, 'u_ambient');
  if (!u_ambient) {
    console.log('failed to get storage location of u_ambient')
    return false;
  }

  // get the storage location of u_diffuse
  u_diffuse = gl.getUniformLocation(gl.program, 'u_diffuse');
  if (!u_diffuse) {
    console.log('failed to get storage location of u_diffuse')
    return false;
  }

  // get the storage location of u_diffuse
  u_specular = gl.getUniformLocation(gl.program, 'u_specular');
  if (!u_specular) {
    console.log('failed to get storage location of u_specular')
    return false;
  }

  // set and intial value for this matrix to identity
  var identityM = new Matrix4();
  gl.uniformMatrix4fv(u_ModelMatrix, false, identityM.elements);
}

// global selection vars
let g_selectedColor = [1.0, 1.0, 1.0, 1.0]
let g_globalAngleX = 0;
let g_globalAngleY = 0;
let g_normalOn = false;
let g_lightPos = [0, 1, -2]
let g_lightOn = true;
let g_teapot;
let g_ambient = 0.3;
let g_diffuse = 0.8;
let g_specular = 0.8;

// connect buttons, sliders, etc.. to do stuff
function addActionsForHtmlUI() {

  // normal button
  document.getElementById('normalToggel').onclick = function () { g_normalOn = !g_normalOn; }

  // light button
  document.getElementById('lightToggel').onclick = function () { g_lightOn = !g_lightOn; }

  // x y z light sliders
  document.getElementById('LightSlideX').addEventListener("input", function () {
    g_lightPos[0] = this.value / 100;
    renderScene();
  })
  document.getElementById('LightSlideY').addEventListener("input", function () {
    g_lightPos[1] = this.value / 100;
    renderScene();
  })
  document.getElementById('LightSlideZ').addEventListener("input", function () {
    g_lightPos[2] = this.value / 100;
    renderScene();
  })

  // lighting sliders
  document.getElementById('AmbientSlide').addEventListener("input", function () {
    g_ambient = this.value / 100;
    renderScene();
  })
  document.getElementById('DiffuseSlide').addEventListener("input", function () {
    g_diffuse = this.value / 100;
    renderScene();
  })
  document.getElementById('SpecularSlide').addEventListener("input", function () {
    g_specular = this.value / 100;
    renderScene();
  })
}

// move camera with mouse
function click(ev) {

  // removing for this project
  return

  // extract the click coordinates from event
  let [x, y] = convertCoordinatesEventToGL(ev);

  console.log()

  // convert coordinates to camera position
  g_globalAngleX = 180 * [x, y][0]
  g_globalAngleY = 180 * [x, y][1]
}

function keydown(ev) {

  // movement
  //let moveAmount = 0.01 * g_seconds;
  let moveAmount = 0.2
  if (ev.keyCode == 87) { // w
    g_camera.moveForward(moveAmount);
  }
  if (ev.keyCode == 68) { // d
    g_camera.moveLeft(moveAmount);
  }
  if (ev.keyCode == 65) { // a
    g_camera.moveRight(moveAmount);
  }
  if (ev.keyCode == 83) { // s
    g_camera.moveBackwards(moveAmount);
  }

  // minecraft add/delete blocks
  if (ev.keyCode == 86) { // 'V' key for Add
    modifyMap(1);
  }
  if (ev.keyCode == 66) { // 'B' key for Delete
    modifyMap(-1);
  }


  // rotation 
  let rotAmount = 0.01 * g_seconds;
  if (ev.keyCode == 69) { // e
    g_camera.pan(rotAmount);
  }
  if (ev.keyCode == 81) { // q
    g_camera.pan(-rotAmount);
  }
}

// controlls camera rotaion
function onMove(ev) {
  let deltaX = ev.movementX;
  let deltaY = ev.movementY;

  let sensitivityX = 0.1;
  let sensitivityY = 1.5;
  let radiansX = (deltaX * sensitivityX * Math.PI) / 180;
  let radiansY = -(deltaY * sensitivityY * Math.PI) / 180;

  g_camera.pan(radiansX);
  g_camera.tilt(radiansY)
}

// main function
function main() {

  // call setup funcitons
  setupWebGL(); // setup canvas and gl variables
  connectVariablesToGLSL(); //setup GLSL shader program and aconnect GLSL varaibles
  addActionsForHtmlUI(); // setup html buttons

  initTextures();

  // setup mouse camera interaction
  //canvas.onmousedown = click;
  //canvas.onmousemove = function (ev) { if (ev.buttons == 1) { click(ev) } };

  // setup mouse look
  canvas.onclick = function () {
    canvas.requestPointerLock();
  };
  document.addEventListener('pointerlockchange', lockChangeAlert, false);

  // setup keyboard interaction
  document.onkeydown = keydown;

  // Specify the color for clearing <canvas>
  gl.clearColor(0.0, 0.0, 0.0, 1.0);

  // Clear <canvas>
  //gl.clear(gl.COLOR_BUFFER_BIT);

  g_camera = new Camera();

  // create 3d model
  g_teapot = new Model("teapot.obj");
  g_teapot.matrix.translate(-2, 0, 0);

  // render
  renderScene();
  requestAnimationFrame(tick);
}

function lockChangeAlert() {
  if (document.pointerLockElement === canvas) {
    console.log('The pointer lock status is now locked');
    // Attach the mousemove event to the document when locked
    document.addEventListener("mousemove", onMove, false);
  } else {
    console.log('The pointer lock status is now unlocked');
    // Remove the event when unlocked (Esc key)
    document.removeEventListener("mousemove", onMove, false);
  }
}


var g_startTime = performance.now() / 1000;
var g_seconds = performance.now() / 1000 - g_startTime;

function tick() {
  //print debug info so we knwo we are running
  g_seconds = performance.now() / 1000 - g_startTime;
  //console.log(g_seconds);

  // update animations
  //updateAnimationAngles();

  // draw everything
  renderScene();

  // tell the browser to update again when it has time
  requestAnimationFrame(tick);
}


function updateAnimationAngles() {
  g_lightPos[0] = Math.cos(g_seconds);
}


function convertCoordinatesEventToGL(ev) {
  var x = ev.clientX; // x coordinate of a mouse pointer
  var y = ev.clientY; // y coordinate of a mouse pointer
  var rect = ev.target.getBoundingClientRect();

  x = ((x - rect.left) - canvas.width / 2) / (canvas.width / 2);
  y = (canvas.height / 2 - (y - rect.top)) / (canvas.height / 2);

  return [x, y];
}



// handles the drawing of everything on the screen whenever it is updated
function renderScene() {
  // start preformance
  var startTime = performance.now();

  // make sure camera is updated
  //console.log(g_camera.eye);
  //g_camera.moveForward(g_seconds * 0.01); // camera moving test
  //g_camera.pan(g_seconds * Math.PI / (360 * 10)); // camera rotate test
  g_camera.applyCameraVariables();
  //console.log(g_camera.eye);

  // set the cameras rotation matix
  var globalRotMat = new Matrix4().rotate(g_globalAngleX, 0, 1, 0);
  globalRotMat.rotate(-g_globalAngleY, 1, 0, 0);
  gl.uniformMatrix4fv(u_GlobalRotateMatrix, false, globalRotMat.elements);

  // Clear <canvas>
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  drawWorld();

  // display preformance
  var duration = performance.now() - startTime;
  sendTextToHTML(" ms: " + Math.floor(duration) + " fps: " + Math.floor(1000 / duration), "preformance")
}



function initTextures() {
  // create texture object
  var texture = gl.createTexture();
  if (!texture) {
    console.log('failed to create the texture object')
    return false;
  }

  // create image object
  var image = new Image();
  if (!image) {
    console.log('failed to create the image object')
    return false;
  }
  // regeter the event handler to be calledd on loading an image
  image.onload = function () { sendImageToTEXTURE0(image); }
  // tell the browser to load the image
  image.src = 'earth_sphere_texture.png'

  // add more textures later
  return true;
}

function sendImageToTEXTURE0(image) {

  // create texture object
  var texture = gl.createTexture();
  if (!texture) {
    console.log('failed to create the texture object')
    return false;
  }

  // flip images y axis  
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  // enable texture unit0
  gl.activeTexture(gl.TEXTURE0);
  // bind the texture object to the target
  gl.bindTexture(gl.TEXTURE_2D, texture);

  // set the texture parameters
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  //gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  //gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  // set the texture image
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);

  // set the texture unit 0 to the sampler
  gl.uniform1i(u_Sampler0, 0);

  //gl.clear(gl.COLOR_BUFFER_BIT); // clear <canvas>

  //gl.drawArrays(gl.TRIANGLE_STRIP, 0, n); // draw rectangle
  console.log('finished loadTexture')
}




// display text in html
function sendTextToHTML(text, htmlID) {
  var htmlElm = document.getElementById(htmlID);
  if (!htmlElm) {
    console.log("Failed to get " + htmlID + " from HTML");
    return;
  }
  htmlElm.innerHTML = text;
}



var g_map = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
]


function drawMap() {

  // removing for this project (for now)
  return

  var c = new Cube();
  for (x = 0; x < g_map.length; x++) {
    for (y = 0; y < g_map[x].length; y++) {
      /*
      c.color = [1.0, 1.0, 1.0, 1.0];
      c.textureColorWeight = 0;
      c.matrix.setTranslate(x - g_map.length / 2, -0.49, y - g_map[x].length / 2);
      c.renderFaster();
      */

      if (g_map[x][y] != 0) {
        for (let i = 0; i < g_map[x][y]; i++) {
          c.color = [1.0, 1.0, 1.0, 1.0];
          c.textureColorWeight = 1;
          c.matrix.setTranslate(x - g_map.length / 2, -1.5 + i * 1, y - g_map[x].length / 2);
          c.renderfast();
        }
      }
    }
  }
}


function modifyMap(delta) {
  // calc direction vector the camera is looking
  let d = new Vector3();
  d.set(g_camera.at);
  d.sub(g_camera.eye);
  d.normalize();

  // get point 2 units in front of the camera
  let reach = 2.0;
  let targetX = g_camera.eye.elements[0] + (d.elements[0] * reach);
  let targetZ = g_camera.eye.elements[2] + (d.elements[2] * reach);

  // convert world coordinates back to map indices
  let mapX = Math.round(targetX + g_map.length / 2);
  let mapY = Math.round(targetZ + g_map[0].length / 2);

  // Check if we are within bounds of the array
  if (mapX >= 0 && mapX < g_map.length && mapY >= 0 && mapY < g_map[0].length) {
    // add or subtract from the stack height
    g_map[mapX][mapY] += delta;

    // keep height within reasonable/positive limits
    if (g_map[mapX][mapY] < 0) g_map[mapX][mapY] = 0;
    //if (g_map[mapX][mapY] > 10) g_map[mapX][mapY] = 10;

    console.log(`Modified map at [${mapX}, ${mapY}]. New height: ${g_map[mapX][mapY]}`);
    renderScene(); // Redraw immediately
  }
}


function drawWorld() {

  // setting ambient, diffuse, and specular
  gl.uniform1f(u_ambient, g_ambient);
  gl.uniform1f(u_diffuse, g_diffuse);
  gl.uniform1f(u_specular, g_specular);

  // pass the lgith position to GLSL
  gl.uniform3f(u_lightPos, g_lightPos[0], g_lightPos[1], g_lightPos[2]);

  // pass the camera position to GLSL
  gl.uniform3f(u_cameraPos, g_camera.eye.elements[0], g_camera.eye.elements[1], g_camera.eye.elements[2]);

  gl.uniform1i(u_lightOn, g_lightOn);

  // draw the light
  var light = new Cube();
  light.color = [2, 2, 0, 1];
  light.matrix.translate(g_lightPos[0], g_lightPos[1], g_lightPos[2]);
  light.matrix.scale(0.1, 0.1, 0.1);
  light.renderFaster();


  // ground cube
  var groundCube = new Cube();
  groundCube.color = [0.027, 0.38, 0.12, 1.0];
  groundCube.textureColorWeight = 0;
  if (g_normalOn) groundCube.textureColorWeight = 2.0;
  groundCube.matrix.translate(0, -2, 0);
  groundCube.matrix.scale(20, 0, 20);
  groundCube.renderFaster();


  // sky cube
  var skyCube = new Cube();
  skyCube.color = [0.0, 0.0, 1.0, 1.0];
  skyCube.textureColorWeight = 0;
  if (g_normalOn) skyCube.textureColorWeight = 2.0;
  skyCube.matrix.scale(-20, -20, -20); // inverted casue we're looking at inside
  skyCube.renderFaster();


  // draw sphere for lighting/test
  var testSphere = new Sphere();
  testSphere.color = [1.0, 0.0, 0.0, 1.0]
  testSphere.textureColorWeight = 1
  testSphere.specularCoef = 1.0;
  if (g_normalOn) testSphere.textureColorWeight = 2.0;
  testSphere.render()


  /*
  // render teapot model
  g_teapot.color = [1.0, 0.0, 0.0, 1.0]
  g_teapot.textureColorWeight = 0;
  if (g_normalOn) g_teapot.textureColorWeight = 2.0;
  g_teapot.specularCoef = 1.0;
  g_teapot.render();
  */

  drawMap();
}
