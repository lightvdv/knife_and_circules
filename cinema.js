import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { daylight, clock } from "./materials.js";

// Одна четверть разрешения по каждой оси для ореолов от ярких источников.
export function cinema(renderer, camera) {
  const main = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(1, 1),
  });
  const glow = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: false,
  });
  const width = new T.Vector2();
  const vertexShader =
    "varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const uniforms = {
    frame: { value: main.texture },
    depth: { value: main.depthTexture },
    glow: { value: glow.texture },
    daylight,
    clock,
    pixel: { value: new T.Vector2() },
    inside: { value: 0 },
    high: { value: 0 },
  };
  const pass = (fragmentShader) =>
    new FullScreenQuad(
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        depthTest: false,
        depthWrite: false,
      }),
    );
  const bright =
    pass(`varying vec2 tex;uniform sampler2D frame;uniform vec2 pixel;
 void main(){
 vec3 sum=vec3(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec3 col=texture2D(frame,tex+vec2(float(i),float(j))*pixel*1.45).rgb;
 sum+=clamp(col-.38,0.,1.18);
 }
 gl_FragColor=vec4(sum/9.,1.);}`);
  const grade =
    pass(`varying vec2 tex;uniform sampler2D frame,depth,glow;uniform vec2 pixel;
 uniform float daylight,clock,inside,high;
 float rangeAt(vec2 u){return .07/(1.-texture2D(depth,u).x*(1.-.07/430.));}
 void main(){
 float d=rangeAt(tex);
 vec3 col=texture2D(frame,tex).rgb;
 vec3 haze=vec3(0.);
 float shade=0.;
 for(int i=0;i<12;i++){
 float t=float(i),r=(t+.5)/12.;
 vec2 off=vec2(cos(t*2.4),sin(t*2.4))*pixel;
 haze+=texture2D(glow,tex+off*(3.+r*r*29.)).rgb*(1.4-.8*r);
 if(high>.5&&d<55.){
 float dz=d-rangeAt(tex+off*(2.+r*min(120./d,18.)));
 shade+=smoothstep(.015,.135,dz)*(1.-smoothstep(.17,1.25,dz));
 }}
 col=col*(1.-.048*shade)+haze*.053;
 float fog=(1.-exp(-d*.010))*smoothstep(.08,.34,tex.y)*(1.-smoothstep(.44,.68,tex.y))*(1.-smoothstep(105.,210.,d))*(1.-inside);
 col=mix(col,vec3(.20,.305,.36),.58*fog);
 float night=1.-daylight;
 float l=dot(col,vec3(.22,.67,.11));
 col=mix(vec3(l),col,.87);
 col*=mix(vec3(1.15,1.09,1.04),vec3(.82,1.035,1.13),night);
 col.r+=night*max(0.,col.r-col.b)*.45;
 col*=1.-.74*dot(tex-.5,tex-.5);
 col=col*(1.52*col+.16)/(col*(1.45*col+.56)+.105);
 col=pow(max(col,vec3(0.)),vec3(1.19));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))+clock*.011))-.5)*.018;
 }`);
  let enabled = false;
  return {
    resize(q) {
      enabled = q > 0 && renderer.extensions.has("EXT_color_buffer_float");
      renderer.getDrawingBufferSize(width);
      let samples = q > 1 ? 4 : 2;
      if (main.samples !== samples) {
        main.dispose();
        main.samples = samples;
      }
      main.setSize(width.x, width.y);
      glow.setSize(Math.ceil(width.x / 4), Math.ceil(width.y / 4));
      uniforms.high.value = q;
      uniforms.pixel.value.set(1 / width.x, 1 / width.y);
    },
    draw(scene, inside) {
      if (!enabled) {
        renderer.render(scene, camera);
        return;
      }
      uniforms.inside.value = inside ? 1 : 0;
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);
      renderer.setRenderTarget(glow);
      bright.render(renderer);
      renderer.setRenderTarget(null);
      grade.render(renderer);
    },
  };
}
