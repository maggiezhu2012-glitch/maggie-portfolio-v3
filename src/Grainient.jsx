import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle } from 'ogl'
import './Grainient.css'

const hexToRgb = hex => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return [1, 1, 1]
  return result.slice(1).map(value => parseInt(value, 16) / 255)
}

const vertex = `#version 300 es
in vec2 position;
void main(){gl_Position=vec4(position,0.0,1.0);}`

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;uniform float iTime,uTimeSpeed,uColorBalance,uWarpStrength,uWarpFrequency,uWarpSpeed,uWarpAmplitude,uBlendAngle,uBlendSoftness,uRotationAmount,uNoiseScale,uGrainAmount,uGrainScale,uGrainAnimated,uContrast,uGamma,uSaturation,uZoom;uniform vec2 uCenterOffset;uniform vec3 uColor1,uColor2,uColor3;out vec4 fragColor;
#define S(a,b,t) smoothstep(a,b,t)
mat2 Rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
vec2 hash(vec2 p){p=vec2(dot(p,vec2(2127.1,81.17)),dot(p,vec2(1269.5,283.37)));return fract(sin(p)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);float n=mix(mix(dot(-1.0+2.0*hash(i),f),dot(-1.0+2.0*hash(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(-1.0+2.0*hash(i+vec2(0,1)),f-vec2(0,1)),dot(-1.0+2.0*hash(i+vec2(1)),f-vec2(1)),u.x),u.y);return .5+.5*n;}
void main(){
  float t=iTime*uTimeSpeed;vec2 uv=gl_FragCoord.xy/iResolution;float ratio=iResolution.x/iResolution.y;vec2 tuv=uv-.5+uCenterOffset;tuv/=max(uZoom,.001);
  float degree=noise(vec2(t*.1,tuv.x*tuv.y)*uNoiseScale);tuv.y/=ratio;tuv*=Rot(radians((degree-.5)*uRotationAmount+180.));tuv.y*=ratio;
  float amplitude=uWarpAmplitude/max(uWarpStrength,.001);float warpTime=t*uWarpSpeed;tuv.x+=sin(tuv.y*uWarpFrequency+warpTime)/amplitude;tuv.y+=sin(tuv.x*(uWarpFrequency*1.5)+warpTime)/(amplitude*.5);
  float b=uColorBalance,s=max(uBlendSoftness,0.);float blendX=(tuv*Rot(radians(uBlendAngle))).x;float edge0=-.3-b-s,edge1=.2-b+s,v0=.5-b+s,v1=-.3-b-s;
  vec3 layer1=mix(uColor3,uColor2,S(edge0,edge1,blendX));vec3 layer2=mix(uColor2,uColor1,S(edge0,edge1,blendX));vec3 col=mix(layer1,layer2,S(v0,v1,tuv.y));
  vec2 grainUv=uv*max(uGrainScale,.001);if(uGrainAnimated>.5)grainUv+=vec2(iTime*.05);float grain=fract(sin(dot(grainUv,vec2(12.9898,78.233)))*43758.5453);col+=(grain-.5)*uGrainAmount;
  col=(col-.5)*uContrast+.5;float luma=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(luma),col,uSaturation);col=pow(max(col,0.),vec3(1./max(uGamma,.001)));fragColor=vec4(clamp(col,0.,1.),1.);
}`

export default function Grainient({
  className = '', color1 = '#5b654b', color2 = '#041410', color3 = '#334e0a',
  timeSpeed = .25, colorBalance = 0, warpStrength = 1, warpFrequency = 5,
  warpSpeed = 2, warpAmplitude = 50, blendAngle = 0, blendSoftness = .05,
  rotationAmount = 500, noiseScale = 2, grainAmount = .1, grainScale = 2,
  grainAnimated = false, contrast = 1.5, gamma = 1, saturation = 1,
  centerX = 0, centerY = 0, zoom = .9,
}) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const renderer = new Renderer({ webgl: 2, alpha: true, antialias: false, dpr: Math.min(window.devicePixelRatio || 1, 2) })
    const gl = renderer.gl
    container.appendChild(gl.canvas)
    const program = new Program(gl, { vertex, fragment, uniforms: {
      iTime:{value:0},iResolution:{value:new Float32Array([1,1])},uTimeSpeed:{value:timeSpeed},uColorBalance:{value:colorBalance},uWarpStrength:{value:warpStrength},uWarpFrequency:{value:warpFrequency},uWarpSpeed:{value:warpSpeed},uWarpAmplitude:{value:warpAmplitude},uBlendAngle:{value:blendAngle},uBlendSoftness:{value:blendSoftness},uRotationAmount:{value:rotationAmount},uNoiseScale:{value:noiseScale},uGrainAmount:{value:grainAmount},uGrainScale:{value:grainScale},uGrainAnimated:{value:grainAnimated?1:0},uContrast:{value:contrast},uGamma:{value:gamma},uSaturation:{value:saturation},uCenterOffset:{value:new Float32Array([centerX,centerY])},uZoom:{value:zoom},uColor1:{value:new Float32Array(hexToRgb(color1))},uColor2:{value:new Float32Array(hexToRgb(color2))},uColor3:{value:new Float32Array(hexToRgb(color3))},
    }})
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
    const resize = () => { const rect=container.getBoundingClientRect();renderer.setSize(Math.max(1,rect.width),Math.max(1,rect.height));program.uniforms.iResolution.value.set([gl.drawingBufferWidth,gl.drawingBufferHeight]);renderer.render({scene:mesh}) }
    const observer = new ResizeObserver(resize);observer.observe(container);resize()
    let frame=0;const start=performance.now();let pageVisible=!document.hidden
    const draw = time => { program.uniforms.iTime.value=(time-start)*.001;renderer.render({scene:mesh});frame=requestAnimationFrame(draw) }
    const updateVisibility=()=>{pageVisible=!document.hidden;if(pageVisible&&!frame)frame=requestAnimationFrame(draw);if(!pageVisible&&frame){cancelAnimationFrame(frame);frame=0}}
    document.addEventListener('visibilitychange',updateVisibility);frame=requestAnimationFrame(draw)
    return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',updateVisibility);gl.getExtension('WEBGL_lose_context')?.loseContext();gl.canvas.remove()}
  }, [blendAngle,blendSoftness,centerX,centerY,color1,color2,color3,colorBalance,contrast,gamma,grainAmount,grainAnimated,grainScale,noiseScale,rotationAmount,saturation,timeSpeed,warpAmplitude,warpFrequency,warpSpeed,warpStrength,zoom])

  return <div ref={containerRef} className={`grainient-container ${className}`.trim()} aria-hidden="true" />
}
