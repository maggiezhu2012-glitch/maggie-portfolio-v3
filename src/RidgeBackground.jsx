import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle } from 'ogl'

/*
MIT License
Copyright (c) 2026 Open Shaders

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

// @alexmiracle · OpenShaders: https://openshaders.com/@alexmiracle
// Public Copy code shader; viewport scale increased for a denser pattern.
const vertex = `attribute vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}`
const fragment = `precision highp float;

uniform vec2 iResolution;
uniform float iTime;
uniform float uLightMode;
uniform vec3 uDarkBackground;
uniform vec3 uLightBackground;


const float HUE = 0.776694238;
const float HUE_SPREAD = -0.00625268556;
const float HUE_TRAVEL = 2.22162986;
const float CHROMA = 0.0950705856;
const float LIGHTNESS = 0.549594283;
const float COLOUR_CYCLE = 0.115062326;
const float THETA = 2.11010027;
const float SHEAR = 0.962068677;
const float SHRINK = 0.955530286;
const float LAYERS = 81.0;
const float WARP_FREQ_X = 0.5846892;
const float WARP_FREQ_Y = 2.43122697;
const float WARP_AMP_X = 0.101739891;
const float WARP_AMP_Y = 0.0227734521;
const float ASPECT_X = 2.32545638;
const float ASPECT_Y = 0.177258745;
const float OFFSET_X = 0.339116961;
const float OFFSET_Y = -0.0506321751;
const float TILT = -1.98592377;
const float ZOOM = 2.6;
const float CENTRE_X = -0.510877371;
const float CENTRE_Y = 0.469581306;
const float GLOW_SIZE = 0.0024640034;
const float FALLOFF = 0.412456542;
const float VIGNETTE = 0.116595976;
const float FLOW_SPEED = 0.383633196;
const float FLOW_DIRECTION = -1.0;
const float BREATH_RATE = 0.58522433;
const float BREATH_AMOUNT = 0.067503579;
const float PHASE = 72.7893524;
const float ECHO = 0.0;
const float ECHO_SHIFT = 0.159816563;
const float SOFTNESS = 0.00247653923;
const float LIGHT_SWING = 0.296623409;

const float TAU = 6.28318530718;

vec3 oklchToLinear(float L, float C, float h) {
  float a = C * cos(h), b = C * sin(h);
  float l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  float m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  float s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  vec3 lms = vec3(l_, m_, s_);
  lms = lms * lms * lms;
  return mat3(4.0767416621, -1.2684380046, -0.0041960863,
              -3.3077115913, 2.6097574011, -0.7034186147,
              0.2309699292, -0.3413193965, 1.7076147010) * lms;
}

float blueNoise(vec2 p, float frame) {
  p += 5.588238 * mod(frame, 64.0);
  return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y));
}

void main() {
  vec2 R = iResolution.xy;
  vec2 pos = (gl_FragCoord.xy - 0.5 * R) / R.y;
  float t = iTime * FLOW_SPEED * FLOW_DIRECTION + PHASE;
  float breath = (-sin(iTime * BREATH_RATE * 1.5) + sin(iTime * BREATH_RATE + 1.0)) * 0.25 + 0.5;

  vec2 u = (pos - vec2(CENTRE_X, CENTRE_Y)) * (ZOOM - breath * BREATH_AMOUNT);
  float ct = cos(TILT), st = sin(TILT);
  u = mat2(ct, st, -st, ct) * u;

  mat2 fold = mat2(cos(THETA), sin(THETA), -SHEAR, cos(THETA));

  float hue0 = HUE * TAU;
  float hue1 = hue0 + HUE_SPREAD * TAU;
  vec3 color = vec3(0.0);

  for (float i = 1.0; i <= 96.0; i += 1.0) {
    if (i > LAYERS) break;
    u.x += -sin(u.y * WARP_FREQ_X + t + i * 0.007) * WARP_AMP_X;
    u.y += -sin(u.x * WARP_FREQ_Y - t + i * 0.02) * WARP_AMP_Y;
    u = fold * u * SHRINK;

    vec2 q = u - vec2(OFFSET_X + breath * 0.1, OFFSET_Y);
    vec2 s = vec2(q.x * ASPECT_X, q.y * ASPECT_Y);
    float glow = GLOW_SIZE / (dot(s, s) + SOFTNESS);
#ifndef SKIP_ECHO
    vec2 e = vec2((q.x - ECHO_SHIFT) * ASPECT_X, s.y);
    glow += ECHO * GLOW_SIZE / (dot(e, e) + SOFTNESS);
#endif
    glow *= 0.25 + breath * 0.4;

    float r = length(u);
    float k = sin(i * COLOUR_CYCLE + t * 1.2 + r * HUE_TRAVEL) * 0.5 + 0.5;
    vec3 tint = clamp(oklchToLinear(LIGHTNESS + LIGHT_SWING * k, CHROMA * (0.75 + 0.35 * k), mix(hue0, hue1, k)), 0.0, 1.0);
    color += glow * tint * exp2(-r * FALLOFF);
  }

  vec3 x = max(color, 0.0);
  color = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(0.85, 0.92, 0.98));

  float edge = smoothstep(0.5, 1.6, length(pos));
  color *= 1.0 - edge * VIGNETTE;

  vec3 dark = uDarkBackground + color * (1.0 - uDarkBackground);
  float strength = max(color.r, max(color.g, color.b));
  vec3 light = uLightBackground * (1.0 - strength) + color * 0.96;
  color = mix(dark, light, uLightMode);

  color += (blueNoise(gl_FragCoord.xy, floor(iTime * 24.0)) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`

export default function RidgeBackground() {
  const ref = useRef(null)
  useEffect(() => {
    const host = ref.current
    let renderer
    try { renderer = new Renderer({ alpha: true, antialias: false, dpr: 1, powerPreference: 'low-power' }) } catch { return }
    const gl = renderer.gl
    const canvas = gl.canvas
    host.appendChild(canvas)
    const geometry = new Triangle(gl)
    const program = new Program(gl, {
      vertex, fragment, transparent: false, depthTest: false, depthWrite: false,
      uniforms: { iResolution: { value: [1, 1] }, iTime: { value: 0 }, uLightMode: { value: 0 }, uDarkBackground: { value: [.035, .065, .11] }, uLightBackground: { value: [1, 1, 1] } },
    })
    const mesh = new Mesh(gl, { geometry, program })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame, visible = false, last = -Infinity
    const resize = () => {
      const width = window.innerWidth, height = window.innerHeight
      renderer.setSize(Math.min(1400, Math.max(1, width)), Math.min(1500, Math.max(1, height)))
      program.uniforms.iResolution.value = [Math.max(1, width), Math.max(1, height)]
      renderer.render({ scene: mesh })
    }
    const draw = now => {
      if (!visible || document.hidden || reduced.matches) return
      if (now - last > 33) {
        program.uniforms.iTime.value = now / 1000
        renderer.render({ scene: mesh }); last = now
      }
      frame = requestAnimationFrame(draw)
    }
    const resume = () => {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(draw)
    }
    resize()
    window.addEventListener('resize', resize)
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume() })
    intersection.observe(host)
    document.addEventListener('visibilitychange', resume); reduced.addEventListener('change', resume)
    return () => {
      cancelAnimationFrame(frame); window.removeEventListener('resize', resize); intersection.disconnect()
      document.removeEventListener('visibilitychange', resume); reduced.removeEventListener('change', resume)
      geometry.remove(); program.remove(); canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])
  return <div className="ridge-background" ref={ref} aria-hidden="true" />
}
