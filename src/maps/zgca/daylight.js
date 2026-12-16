// Realtime shaders adapted from liwenyu2002/zgca-campus-3d, src/{post,film}.js
// at 9ef998432e31c551c5e43614bd0ea165424a1add. See CREDITS.md.
import * as T from 'three'
import { film } from './model/src/film.js'

const fragmentShader = `
 ${film}
 varying vec2 tex;uniform bool detailed;uniform sampler2D frameMap,depthMap;uniform vec2 frustum,px,k;
 // Reconstruct positive eye distance with the exact inverse of the depth pass.
 float depthAt(vec2 uv){
  float d=texture2D(depthMap,uv).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
   return k.x*k.y/(k.x+d*(k.y-k.x));
  #elif defined(USE_LOGARITHMIC_DEPTH_BUFFER)
   return exp2(d*log2(k.y+1.))-1.;
  #else
   return k.x*k.y/(k.y-d*(k.y-k.x));
  #endif
 }
 float horizon(vec2 du,float z,float r){
  float h=z-depthAt(tex+du);
  return clamp(h/sqrt(h*h+r*r),-.97,.97)*(1.-smoothstep(r*2.,r*6.,abs(h)));
 }
 // A four-tap cross catches unresolved rails and narrow mullions. Opposing
 // gradients cancel on ordinary edges, preserving the outlines and lettering.
 vec3 smoothDetails(vec3 c,float z){
  vec2 off=px*.84;
  vec3 l=texture2D(frameMap,tex-vec2(off.x,0.)).rgb;
  vec3 r=texture2D(frameMap,tex+vec2(off.x,0.)).rgb;
  vec3 t=texture2D(frameMap,tex-vec2(0.,off.y)).rgb;
  vec3 b=texture2D(frameMap,tex+vec2(0.,off.y)).rgb;
  const vec3 luma=vec3(.2126,.7152,.0722);
  vec2 line=abs(vec2(dot(l+r-2.*c,luma),dot(t+b-2.*c,luma)));
  vec2 edge=abs(vec2(dot(l-r,luma),dot(t-b,luma)));
  vec2 thin=smoothstep(vec2(.015),vec2(.12),line-.74*edge);
  float coverage=detailed?smoothstep(8.,135.,z):.3;
  vec2 weight=.085*coverage+thin*(.09+.13*coverage);
  return c+weight.x*(.5*(l+r)-c)+weight.y*(.5*(t+b)-c);
 }
 void main(){
  vec3 rgb=texture2D(frameMap,tex).rgb;
  float z=detailed?depthAt(tex):1000.,ao=0.;
  if(z<315.){
   float phi=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*.628;vec2 v=vec2(cos(phi),sin(phi));
   float base=px.y*frustum.y*z;
   for(int i=0;i<10;i++){
    float r=(i<5?clamp(.42/base,2.,10.):clamp(1.98/base,5.,32.));
    vec2 p=v*r*px;
    float a=horizon(p,z,r*base),b=horizon(-p,z,r*base);
    ao+=max(0.,a+b-.12);
    v=mat2(.809,.5878,-.5878,.809)*v;
   }
  }

  rgb=smoothDetails(rgb,z);
  rgb*=1.-min(.63,ao*.095)*(1.-smoothstep(160.,315.,z));
  rgb=photoGrade(rgb,tex,1.);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`

// One target per active view. The campus stays cached on exit, the target does not.
export function createRenderPass(renderer) {
  const gl = renderer.getContext()
  const reversed = renderer.capabilities.reversedDepthBuffer
  const small = matchMedia('(pointer: coarse)').matches || innerWidth < 700
  const depth = new T.DepthTexture(1, 1, reversed ? T.FloatType : T.UnsignedIntType)
  const depthFormat = reversed ? gl.DEPTH_COMPONENT32F : gl.DEPTH_COMPONENT24
  const supported = gl.getInternalformatParameter(gl.RENDERBUFFER, depthFormat, gl.SAMPLES) || []
  const samples = small ? 0 : [4, 2].find((n) => supported.includes(n)) || 0
  const target = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    depthTexture: depth,
    samples,
  })
  const uniforms = {
    frameMap: { value: target.texture },
    depthMap: { value: depth },
    detailed: { value: true },
    k: { value: new T.Vector2() },
    px: { value: new T.Vector2() },
    frustum: { value: new T.Vector2() },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    fragmentShader,
    vertexShader: 'varying vec2 tex; void main(){tex=uv; gl_Position=vec4(position.xy,0.,1.);}',
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const last = new T.Matrix4()
  let first = true
  return {
    get pending() {
      return !uniforms.detailed.value
    },
    draw(scene, camera) {
      const { width, height } = renderer.domElement
      if (!width || !height) return
      if (width !== target.width || height !== target.height) target.setSize(width, height)
      // Keep the color treatment in motion. On phones restore contact shadows on
      // the first still frame. Both the explorer and the kart change the FOV.
      uniforms.detailed.value = !small || first || last.equals(camera.matrixWorld)
      last.copy(camera.matrixWorld)
      first = false
      uniforms.k.value.set(camera.near, camera.far)
      uniforms.px.value.set(1 / width, 1 / height)
      const projection = camera.projectionMatrix.elements
      uniforms.frustum.value.set(2 / projection[0], 2 / projection[5])
      const previous = renderer.getRenderTarget()
      try {
        renderer.setRenderTarget(target)
        renderer.render(scene, camera)
      } finally {
        renderer.setRenderTarget(previous)
      }
      renderer.render(quad, flat)
    },
    dispose() {
      target.dispose()
      quad.geometry.dispose()
      material.dispose()
    },
  }
}
