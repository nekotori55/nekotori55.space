import { initBuffers } from "./init-buffers";
import { drawScene } from "./draw-scene";

let cubeRotation = 0.0;
let deltaTime = 0;

main();

async function main() {
  // WebGL Initialisation
  const canvas: HTMLCanvasElement = document.querySelector("#gl-canvas")!;
  const gl = canvas.getContext("webgl2");

  if (gl === null) {
    alert("Unable to initialize WebGL. Does your machine support it?");
    return;
  }

  // Drawing
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT);

  const vsSource: string = `
      #version 300 es
      in vec4 aVertexPosition;
      in vec2 aTextureCoord;
      
      uniform mat4 uModelViewMatrix;
      uniform mat4 uProjectionMatrix;

      out highp vec2 vTextureCoord;

      void main() {
          gl_Position = uProjectionMatrix * uModelViewMatrix * aVertexPosition;
          vTextureCoord = aTextureCoord;
      } 
    `;

  const fsSource: string = `
        #version 300 es
        precision highp float;
        
        in highp vec2 vTextureCoord;
        
        uniform sampler2D uSampler;
        
        out vec4 fragColor;
  
        void main() {
            fragColor = texture(uSampler, vTextureCoord);
        }
    `

  const shaderProgram = initShaderProgram(gl, vsSource.trimStart(), fsSource.trimStart());

  const programInfo = {
    program: shaderProgram,
    attribLocations: {
      vertexPosition: gl.getAttribLocation(shaderProgram!, "aVertexPosition"),
      // vertexColor: gl.getAttribLocation(shaderProgram!, "aVertexColor"),
      textureCoord: gl.getAttribLocation(shaderProgram!, "aTextureCoord"),
    },
    uniformLocations: {
      projectionMatrix: gl.getUniformLocation(shaderProgram!, "uProjectionMatrix"),
      modelViewMatrix: gl.getUniformLocation(shaderProgram!, "uModelViewMatrix"),
      uSampler: gl.getUniformLocation(shaderProgram!, "uSampler"),
    },
  };

  const buffers = initBuffers(gl);
  const texture = loadTexture(gl, "textures/dirt.png")

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  let then = 0;
  function render(now: number) {
    now *= 0.001;
    deltaTime = now - then;
    then = now;

    drawScene(gl!, programInfo, buffers, cubeRotation, texture);
    cubeRotation += deltaTime;

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);

  return;
}

function initShaderProgram(gl: WebGL2RenderingContext, vsSource: string, fsSource: string) {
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

function loadShader(gl: WebGL2RenderingContext, type: any, source: string) {
  const shader: WebGLShader = gl.createShader(type)!;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    alert(`An error occured compiling the shaders: ${gl.getShaderInfoLog(shader)}`);
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function loadTexture(gl: WebGL2RenderingContext, url: string) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);

  const level = 0;
  const internalFormat = gl.RGBA;
  const width = 1;
  const height = 1;
  const border = 0;
  const srcFormat = gl.RGBA;
  const srcType = gl.UNSIGNED_BYTE;
  const pixel = new Uint8Array([0, 0, 255, 255]);

  gl.texImage2D(
    gl.TEXTURE_2D,
    level,
    internalFormat,
    width,
    height,
    border,
    srcFormat,
    srcType,
    pixel,
  );

  const image = new Image();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      level,
      internalFormat,
      srcFormat,
      srcType,
      image,
    );
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MAG_FILTER,
      gl.NEAREST,
    );

    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.NEAREST_MIPMAP_NEAREST,
    )


    console.log("Image loaded successfully!");
  };

  image.src = url;

  image.onerror = (error) => {
    console.error("Failed to load image:", error);
  };

  return texture;
}
