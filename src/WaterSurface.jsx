import { useEffect, useRef } from 'react'

// Refraction is confined to the media; the overlaid interface stays sharp.
export default function WaterSurface({ videoRef, enabled }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    if (!gl) return
    const compile = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source); gl.compileShader(shader)
      return shader
    }
    const vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}')
    const fragment = compile(gl.FRAGMENT_SHADER, `precision highp float;
      varying vec2 uv; uniform sampler2D media; uniform vec2 viewport; uniform vec2 sourceSize;
      uniform float now; uniform vec3 drops[8];
      void main(){
        float aspect=viewport.x/viewport.y;
        vec2 offset=vec2(0.); float shine=0.;
        for(int i=0;i<8;i++){
          float age=now-drops[i].z;
          if(age>0. && age<2.0){
            vec2 delta=(uv-drops[i].xy)*vec2(aspect,1.);
            float dist=length(delta); float wave=dist-age*.21;
            float envelope=exp(-wave*wave*180.)*exp(-age*2.3);
            float ripple=sin(wave*95.)*envelope;
            offset+=normalize(delta+vec2(.0001))*vec2(1./aspect,1.)*ripple*.005;
            shine+=ripple*.012;
          }
        }
        float sa=sourceSize.x/sourceSize.y;
        vec2 scale=vec2(min(1.,aspect/sa),min(1.,sa/aspect));
        vec2 coord=(uv-.5)*scale+.5+offset;
        gl_FragColor=vec4(texture2D(media,coord).rgb+shine,1.);
      }`)
    const program = gl.createProgram()
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW)
    const pos=gl.getAttribLocation(program,'position'); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
    const texture=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
    const locations=Object.fromEntries(['viewport','sourceSize','now','drops[0]'].map(n=>[n,gl.getUniformLocation(program,n)]))
    const drops=new Float32Array(24).fill(-10)
    let cursor=0, last=-Infinity, frame, failed=false, uploadedSource=null
    const move=e=>{
      const time=performance.now()/1000
      if(time-last<.055)return
      const rect=canvas.getBoundingClientRect()
      drops.set([(e.clientX-rect.left)/rect.width,1-(e.clientY-rect.top)/rect.height,time],cursor*3)
      cursor=(cursor+1)%8;last=time
    }
    const parent=canvas.parentElement;parent.addEventListener('pointermove',move)
    const render=()=>{
      if(failed)return
      const video=videoRef.current
      const ready=video?.readyState>=2 || video?.complete && video.naturalWidth>0
      if(ready && !document.hidden && canvas.getBoundingClientRect().bottom > 0){
        const rect=canvas.getBoundingClientRect(), ratio=Math.min(devicePixelRatio,2)
        const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio)
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
        try{
          if(uploadedSource!==video || video.videoWidth){
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video)
            if(uploadedSource!==video){
              // Start a gentle ripple as soon as the new image is ready.
              last=performance.now()/1000
              drops.set([.5,.5,last],cursor*3);cursor=(cursor+1)%8
              uploadedSource=video
            }
          }
          if(performance.now()/1000-last<2){
            gl.uniform2f(locations.viewport,w,h);gl.uniform2f(locations.sourceSize,video.videoWidth||video.naturalWidth,video.videoHeight||video.naturalHeight)
            gl.uniform1f(locations.now,performance.now()/1000);gl.uniform3fv(locations['drops[0]'],drops)
            gl.drawArrays(gl.TRIANGLES,0,6);canvas.style.opacity='1'
          }else canvas.style.opacity='0'
        }catch{failed=true;canvas.style.opacity='0'}
      }else canvas.style.opacity='0'
      frame=requestAnimationFrame(render)
    }
    frame=requestAnimationFrame(render)
    return ()=>{
      cancelAnimationFrame(frame);parent.removeEventListener('pointermove',move);canvas.style.opacity='0'
      gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment)
    }
  }, [videoRef, enabled])
  return <canvas ref={ref} className="water-surface" aria-hidden="true" />
}
