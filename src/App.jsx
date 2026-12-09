import { assetUrl } from './asset-url'
import { useCallback, useEffect, useRef, useState } from 'react'
import WaterSurface from './WaterSurface'
import LuminousCopy from './LuminousCopy'
import WorkGallery from './WorkGallery'
import { nextScene } from './scene'
import { playWithFallback } from './playback'

function prepareVideo(video) {
  if (!video.getAttribute('src')) { video.preload='auto'; video.src=video.dataset.src }
}

export default function App() {
  const [scene,setScene]=useState(0), [playing,setPlaying]=useState(false), [error,setError]=useState(false)
  const [worksReady,setWorksReady]=useState(false), [openingReady,setOpeningReady]=useState(false)
  const [loading,setLoading]=useState(false), [aboutReady,setAboutReady]=useState(false), [experienceReady,setExperienceReady]=useState(false)
  const playback=useRef(null)
  const first=useRef(null), second=useRef(null), opening=useRef(null), about=useRef(null), experience=useRef(null), media=useRef(null)
  const state=useRef({scene:0,playing:false,until:0})
  const reduced=useRef(matchMedia('(prefers-reduced-motion: reduce)').matches)
  const updateScene=useCallback(value=>{if(value===3)setWorksReady(true);state.current.scene=value;setScene(value)},[])
  const finish=useCallback(()=>{
    state.current.playing=false;state.current.until=performance.now()+800;setPlaying(false);setLoading(false)
  },[])
  const go=useCallback(async(target)=>{
    if(target===3&&state.current.playing){playback.current?.();first.current.pause();second.current.pause();finish()}
    else if(state.current.playing)return
    setError(false)
    if(target===3){updateScene(3);requestAnimationFrame(()=>document.getElementById('works').scrollIntoView({behavior:reduced.current?'instant':'smooth'}));return}
    const previous=Math.min(state.current.scene,2)
    if(window.scrollY>2)window.scrollTo({top:0,behavior:'instant'})
    if(target===0){first.current.pause();second.current.pause();first.current.currentTime=0;media.current=opening.current;updateScene(0);return}
    const video=target===1?first.current:second.current
    const shouldPlay=target>previous&&!reduced.current
    if(!shouldPlay){updateScene(target);return}
    playback.current?.()
    prepareVideo(video)
    if(video.error)video.load()
    video.currentTime=0;state.current.playing=true;setLoading(true)
    let started=false
    playback.current=playWithFallback(video,{
      onStart:()=>{started=true;updateScene(target);setLoading(false);setPlaying(true)},
      onFinish:()=>{if(!started)setError(true);finish()}
    })
  },[finish,updateScene])
  useEffect(()=>{
    media.current=opening.current
    const onWheel=e=>{
      if(document.querySelector('dialog[open]'))return
      const s=state.current
      if(window.scrollY>2||s.scene===3&&e.deltaY>0)return
      if(Math.abs(e.deltaY)<8)return
      e.preventDefault()
      if(s.playing||performance.now()<s.until)return
      const current=Math.min(s.scene,2),target=nextScene(current,e.deltaY,false)
      if(target!==current){s.until=performance.now()+700;go(target)}
    }
    const onKey=e=>{
      if(document.querySelector('dialog[open]')||['BUTTON','A','INPUT'].includes(document.activeElement.tagName)||window.scrollY>2)return
      if(!['ArrowDown','PageDown','ArrowUp','PageUp',' '].includes(e.key))return
      e.preventDefault()
      const s=state.current
      if(s.playing||performance.now()<s.until)return
      go(nextScene(Math.min(s.scene,2),['ArrowUp','PageUp'].includes(e.key)?-1:1,false))
    }
    window.addEventListener('wheel',onWheel,{passive:false});window.addEventListener('keydown',onKey)
    return()=>{window.removeEventListener('wheel',onWheel);window.removeEventListener('keydown',onKey)}
  },[go])
  useEffect(()=>{
    const old=document.body.style.overflow
    if(scene<3)document.body.style.overflow='hidden'
    return()=>{document.body.style.overflow=old}
  },[scene])
  useEffect(()=>()=>{playback.current?.()},[])
  useEffect(()=>{
    if(openingReady&&!reduced.current)prepareVideo(first.current)
    if(scene===1&&!playing&&!loading&&!reduced.current)prepareVideo(second.current)
  },[openingReady,scene,playing,loading])
  const display=Math.min(scene,2)
  const still=display===2&&experienceReady?2:display>=1&&aboutReady?1:0
  useEffect(()=>{
    media.current=playing?(display===1?first.current:second.current):[opening.current,about.current,experience.current][still]
  },[display,playing,still])
  return <>
    <a className="skip-link" href="#works" onClick={e=>{e.preventDefault();go(3)}}>直接浏览作品</a>
    <header className="site-nav"><div className="brand-lockup"><button className="wordmark" disabled={playing||loading} onClick={()=>go(0)} aria-label="祝海蓉，回到开场">MAGGIE</button><span className="brand-divider" aria-hidden="true">/</span><a className="resume-download" href={assetUrl('/portfolio/zhu-hairong-resume.pdf?v=1781451183ce')} download="祝海蓉-视觉设计师简历.pdf">简历PDF下载</a></div><nav aria-label="主导航"><button disabled={playing||loading} aria-current={scene===1?"page":undefined} onClick={()=>go(1)}>关于我</button><button disabled={playing||loading} aria-current={scene===3?"page":undefined} onClick={()=>go(3)}>精选作品</button><button disabled={playing||loading} onClick={()=>{updateScene(3);requestAnimationFrame(()=>document.getElementById('contact').scrollIntoView({behavior:reduced.current?'instant':'smooth'}))}}>联系 ↗</button></nav></header>
    <main>
      <section className={`story scene-${display} ${playing?'is-playing':''}`} id="top" aria-label="祝海蓉的设计作品集" aria-busy={playing||loading}>
        <div className="story-media">
          <img ref={opening} className={`opening-image ${still===0?'visible':''}`} src={assetUrl('/portfolio/opening-lossless.webp')} alt="" fetchPriority="high" onLoad={()=>setOpeningReady(true)} />
          <img ref={about} className={`opening-image ${still===1?'visible':''}`} src={openingReady?assetUrl('/portfolio/about-lossless.webp'):undefined} alt="" fetchPriority="low" onLoad={()=>setAboutReady(true)} />
          <img ref={experience} className={`opening-image ${still===2?'visible':''}`} src={openingReady&&scene>0?assetUrl('/portfolio/experience-lossless.webp'):undefined} alt="" fetchPriority="low" onLoad={()=>setExperienceReady(true)} />
          <video ref={first} className={display===1&&playing?'visible':''} data-src={assetUrl('/portfolio/intro.mp4?v=7a64accfaa1b')} muted playsInline preload="none" />
          <video ref={second} className={display===2&&playing?'visible':''} data-src={assetUrl('/portfolio/experience.mp4')} muted playsInline preload="none" />
          <WaterSurface videoRef={media} enabled={!playing&&!reduced.current}/>
        </div>
        <div className="story-shade"/>
        <LuminousCopy active={display===1&&!playing} className={`story-copy about-copy ${display===1&&!playing?'is-visible':''}`} aria-hidden={display!==1||playing}>
          <p className="section-label">ABOUT ME</p><h1>祝海蓉</h1><p className="experience-line"><strong>10 年</strong>视觉设计经验</p>
          <h2>品牌运营视觉 · 增长设计<br/>设计体系建设</h2>
          <p>服务于<strong>滴滴出行、每日优鲜</strong>等互联网平台型业务，参与<strong>营销增长设计、IP 体系构建</strong>及 AIGC 设计流程落地。</p>
          <p>擅长将<strong>商业目标转化为视觉策略</strong>，并推动跨团队协同，实现设计系统化与效率提升。</p>
        </LuminousCopy>
        <LuminousCopy active={display===2&&!playing} className={`story-copy philosophy-copy ${display===2&&!playing?'is-visible':''}`} aria-hidden={display!==2||playing}>
          <p className="section-label">MY APPROACH</p><h2>AI 是创意放大器，<br/><span>而非创作主体。</span></h2>
          <h3>策略 · 叙事 · 审美 · 商业判断</h3>
          <p>设计的核心始终由我把握。AI 用于草图推演、风格测试、形象迭代与渲染。</p>
          <p><strong>先搭建创意框架</strong>，再用 AI 拓展视觉可能性；以<strong>视觉规范把控输出</strong>，落地兼顾<strong>艺术表达与商业价值</strong>的营销视觉、IP 及包装设计。</p>
          <div className="expertise"><span>营销视觉</span><span>IP 体系</span><span>包装设计</span></div>
        </LuminousCopy>
        <div className="story-footer"><span className="signature">ART DIRECTION & VISUAL DESIGN</span><div className="scene-tabs" aria-label="选择展示画面">{['开场','关于我','设计理念'].map((label,i)=><button key={label} aria-label={label} aria-current={display===i?'step':undefined} disabled={playing||loading} onClick={()=>go(i)}>{String(i+1).padStart(2,'0')}</button>)}</div><div className="story-links"><button className="text-link" disabled={playing||loading} onClick={()=>go(3)}>精选作品 ↗</button><button className="next-scene" disabled={playing||loading} onClick={()=>go(display+1)}>{loading?'动画加载中':playing?'画面过渡中':display===2?'探索我的作品':'进入下一个画面'}<span>↓</span></button></div></div>
        {error&&<div className="media-error" role="status">视频暂时无法播放。<button onClick={()=>go(3)}>直接浏览作品 ↗</button></div>}
      </section>
      {worksReady&&<WorkGallery onReturn={()=>go(0)}/>}
    </main>
  </>
}
