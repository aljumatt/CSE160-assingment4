// Vertex shader program
var VSHADER_SOURCE = `
  precision mediump float;
  attribute vec4 a_Position;
  attribute vec2 a_UV;
  varying vec2 v_UV;
  uniform mat4 u_ModelMatrix;
  uniform mat4 u_GlobalRotateMatrix;
  uniform mat4 u_ViewMatrix;
  uniform mat4 u_ProjectionMatrix;
  void main() {
    gl_Position = u_ProjectionMatrix * u_ViewMatrix * u_GlobalRotateMatrix * u_ModelMatrix * a_Position;
    v_UV = a_UV;
  }`;

// Fragment shader program
var FSHADER_SOURCE = `
  precision mediump float;
  varying vec2 v_UV;
  uniform vec4 u_FragColor;
  uniform sampler2D u_Sampler0;
  uniform float u_texColorWeight;
  void main() {
    vec4 baseColor = u_FragColor;
    vec4 texColor = texture2D(u_Sampler0, v_UV);
    gl_FragColor = (1.0 - u_texColorWeight) * baseColor + u_texColorWeight * texColor;
    //gl_FragColor = vec4(v_UV,1.0,1.0);
  }`;

let canvas;
let gl;
let a_Position;
let a_UV;
let u_FragColor;
let u_ModelMatrix;
let u_GlobalRotateMatrix;
let u_ViewMatrix;
let u_ProjectionMatrix;
let u_Sampler0;
let u_texColorWeight;
let g_camera;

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

  // Get the storage location of u_FragColor
  a_UV = gl.getAttribLocation(gl.program, 'a_UV');
  if (a_UV < 0) {
    console.log('Failed to get the storage location of a_UV');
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

  // get the storage location of u_texColorWeight
  u_texColorWeight = gl.getUniformLocation(gl.program, 'u_texColorWeight');
  if (!u_texColorWeight) {
    console.log('failed to get storage location of u_texColorWeight')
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


// connect buttons, sliders, etc.. to do stuff
function addActionsForHtmlUI() {
  return;
}

// move camera with mouse
function click(ev) {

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

  // draw everything
  renderScene();

  // tell the browser to update again when it has time
  requestAnimationFrame(tick);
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
  gl.clear(gl.COLOR_BUFFER_BIT);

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
  image.src = 'dirt.png'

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

  // ground cube
  var groundCube = new Cube();
  groundCube.color = [0.0, 1.0, 0.0, 1.0];
  groundCube.textureColorWeight = 0;
  groundCube.matrix.translate(0, -2, 0);
  groundCube.matrix.scale(32, 0, 32);
  groundCube.render();


  // sky cube
  var groundCube = new Cube();
  groundCube.color = [0.0, 0.0, 1.0, 1.0];
  groundCube.textureColorWeight = 0;
  //groundCube.matrix.translate(0, -1, 0);
  groundCube.matrix.scale(1000, 1000, 1000);
  groundCube.render();


  drawMap();
}
