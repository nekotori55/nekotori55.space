import { initBuffers } from "./init-buffers";
import { drawScene } from "./draw-scene";

let squareRotation = 0.0;
let deltaTime = 0;

main();

async function main() {
  // WebGL Initialisation
  const canvas : HTMLCanvasElement = document.querySelector("#gl-canvas")!;
  const gl = canvas.getContext("webgl");

  if (gl === null) {
    alert("Unable to initialize WebGL. Does your machine support it?");
    return;
  }

  // Drawing
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT);

  const vsSource : string = `
      attribute vec4 aVertexPosition;
      attribute vec4 aVertexColor;
      
      uniform mat4 uModelViewMatrix;
      uniform mat4 uProjectionMatrix;

      varying lowp vec4 vColor;

      void main() {
          gl_Position = uProjectionMatrix * uModelViewMatrix * aVertexPosition;
          vColor = aVertexColor;
      } 
    `;

  const fsSource : string = `
        varying lowp vec4 vColor;
  
        void main() {
            gl_FragColor = vColor;
        }
    `

  const shaderProgram = initShaderProgram(gl,vsSource, fsSource);

  const programInfo = {
    program: shaderProgram,
    attribLocations: {
      vertexPosition: gl.getAttribLocation(shaderProgram!, "aVertexPosition"),
      vertexColor: gl.getAttribLocation(shaderProgram!, "aVertexColor"),
    },
    uniformLocations: {
      projectionMatrix: gl.getUniformLocation(shaderProgram!, "uProjectionMatrix"),
      modelViewMatrix: gl.getUniformLocation(shaderProgram!, "uModelViewMatrix"),
    },
  };

  const buffers = initBuffers(gl);
  // drawScene(gl, programInfo, buffers);

  let then = 0;
  function render(now: number) {
    now *= 0.001;
    deltaTime = now - then;
    then = now;

    drawScene(gl!, programInfo, buffers, squareRotation);
    squareRotation += deltaTime;

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);

  return;
}

function initShaderProgram(gl: WebGLRenderingContext, vsSource: string, fsSource: string) {
  const vertexShader = loadShader(gl, gl.VERTEX_SHADER, vsSource);
  const fragmentShader = loadShader(gl, gl.FRAGMENT_SHADER, fsSource);

  if (vertexShader == null || fragmentShader == null) {
    alert("Unable to load shaders")
    return null;
  }

  const shaderProgram = gl.createProgram();
  gl.attachShader(shaderProgram, vertexShader);
  gl.attachShader(shaderProgram, fragmentShader);
  gl.linkProgram(shaderProgram);
  if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
    alert(`Unable to initialize the shader program: ${gl.getProgramInfoLog(shaderProgram,)}`);
    return null;
  }

  return shaderProgram;
}

function loadShader(gl : WebGLRenderingContext, type: any, source: string) {
  const shader : WebGLShader = gl.createShader(type)!;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    alert(`An error occured compiling the shaders: ${gl.getShaderInfoLog(shader)}`);
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}
