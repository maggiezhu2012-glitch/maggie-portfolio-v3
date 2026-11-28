import { assetUrl } from './asset-url'
import { useLayoutEffect, useRef } from 'react'

export default function ProjectDialog({ project, onClose }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    const scrollPosition = window.scrollY
    const overflow = document.body.style.overflow
    dialog.showModal();document.body.style.overflow='hidden'
    return ()=>{dialog.close();document.body.style.overflow=overflow;previous?.focus({preventScroll:true});window.scrollTo({top:scrollPosition,behavior:"instant"})}
  }, [])
  return <dialog ref={ref} className="project-dialog" aria-labelledby="project-title" aria-describedby="project-description" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}}>
    <article className="project-document">
      <div className="dialog-toolbar"><span aria-hidden="true">作品详情</span><button className="dialog-close" onClick={onClose} aria-label="关闭作品详情" title="关闭（Esc）">×</button></div>
      <header className="project-intro"><p>{project.kind}</p><h2 id="project-title">{project.title}</h2><p id="project-description" className="project-description">{project.description}</p></header>
      <div className="project-images">{project.images.map((image,i)=><img key={image.src} src={assetUrl(image.src)} alt={`${project.title} · ${image.alt}`} width={image.width} height={image.height} loading={i<1?'eager':'lazy'} />)}</div>
      {project.videos.map(video=><figure className="project-video" key={video.src}><video src={assetUrl(video.src)} controls playsInline preload="metadata"/><figcaption>{video.label}</figcaption></figure>)}
      <footer className="project-end"><span>谢谢观看</span><button onClick={onClose}>返回作品集 ↗</button></footer>
    </article>
  </dialog>
}
