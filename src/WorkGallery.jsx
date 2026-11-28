import { useState } from 'react'
import FeaturedGallery from './FeaturedGallery'
import RidgeBackground from './RidgeBackground'
import ProjectDialog from './ProjectDialog'
import DraggableMasonry from './DraggableMasonry'

export default function WorkGallery({ onReturn }) {
  const [opened, setOpened] = useState(null)
  return <section className="work-section" id="works" aria-labelledby="works-heading">
    <RidgeBackground />
    <div className="work-heading">
      <div><p className="section-label">SELECTED WORKS</p><h2 id="works-heading">让想象，有形。</h2></div>
      <span className="work-count">精选作品 / 12</span>
    </div>
    <FeaturedGallery onOpen={setOpened} />
    <DraggableMasonry onOpen={setOpened} />
    <footer className="contact-section" id="contact" aria-labelledby="contact-heading">
      <div className="contact-kicker"><span>GET IN TOUCH</span><p>下一次创意，从一次交流开始。</p></div>
      <a className="contact-invitation" href="mailto:762247013@qq.com" aria-label="发邮件联系祝海蓉">
        <h2 id="contact-heading">Let's create<em>something together.</em></h2>
        <span className="contact-arrow" aria-hidden="true">↗</span>
      </a>
      <div className="contact-details">
        <div className="contact-address"><a href="mailto:762247013@qq.com">762247013@qq.com <span aria-hidden="true">↗</span></a><p><span>祝海蓉 / MAGGIE</span><a href="tel:18310502436">TEL:18310502436</a></p></div>
        <p className="contact-fields">品牌运营视觉 · 增长设计 · AIGC</p>
      </div>
      <div className="contact-bottom"><span>PLAY WITH IMAGINATION,DESIGN BY ZHUHAIRONG,2026</span><span>ART DIRECTION / VISUAL DESIGN</span><a href="#top" aria-label="回到开场 ↑" onClick={event => { event.preventDefault(); onReturn() }}>BACK TO TOP ↑</a></div>
    </footer>
    {opened && <ProjectDialog project={opened} onClose={() => setOpened(null)} />}
  </section>
}
