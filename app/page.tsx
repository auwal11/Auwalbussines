'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const portraitUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/file_000000008604921092a6aadacd88118b-ByNpaUkgOF44YevXlbJKBrWhtMHqAc.png'

const skills = [
  { icon: '⌁', title: 'Security testing', description: 'Assessing applications for security weaknesses.' },
  { icon: '⌘', title: 'Web security', description: 'Reviewing web applications and their attack surface.' },
  { icon: '⌬', title: 'Secure systems', description: 'Building with safer defaults and clear boundaries.' },
  { icon: '⟡', title: 'Web3 security', description: 'Exploring security across decentralized systems.' },
]

const projects = [
  { title: 'Application security review', description: 'A focused review of application behavior, risks, and practical remediations.', tags: ['Security', 'Web'] },
  { title: 'Secure system design', description: 'A systems-focused exploration of defensive architecture and safer defaults.', tags: ['Architecture', 'Security'] },
  { title: 'Web3 security research', description: 'Research notes and experiments exploring security in the Web3 ecosystem.', tags: ['Web3', 'Research'] },
]

function ShieldMark() {
  return <svg aria-hidden="true" viewBox="0 0 40 44" className="shield-mark" fill="none"><path d="M20 2 36 8v12c0 10.5-6.7 17.5-16 22C10.7 37.5 4 30.5 4 20V8l16-6Z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" /></svg>
}

export default function Page() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const portraitRef = useRef<HTMLImageElement>(null)
  const animationRef = useRef<number | null>(null)
  const [status, setStatus] = useState('> mapping face... 0%')
  const [revealed, setRevealed] = useState(false)
  const [imageFallback, setImageFallback] = useState(false)
  const [motionReady, setMotionReady] = useState(false)

  const runReveal = useCallback(() => {
    const canvas = canvasRef.current
    const image = portraitRef.current
    if (!canvas || !image || !image.complete || !image.naturalWidth) return
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    setRevealed(false)
    const context = canvas.getContext('2d')
    if (!context) return
    const bounds = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(1, Math.round(bounds.width * ratio))
    canvas.height = Math.max(1, Math.round(bounds.height * ratio))
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    const width = bounds.width
    const height = bounds.height
    const fitScale = Math.min(width / image.naturalWidth, height / image.naturalHeight)
    const drawnWidth = image.naturalWidth * fitScale
    const drawnHeight = image.naturalHeight * fitScale
    const imageLeft = width - drawnWidth
    const sampleWidth = 130
    const sampleHeight = Math.round(sampleWidth * image.naturalHeight / image.naturalWidth)
    const sample = document.createElement('canvas')
    sample.width = sampleWidth
    sample.height = sampleHeight
    const sampleContext = sample.getContext('2d', { willReadFrequently: true })
    if (!sampleContext) return
    try {
      sampleContext.drawImage(image, 0, 0, sampleWidth, sampleHeight)
      const pixels = sampleContext.getImageData(0, 0, sampleWidth, sampleHeight).data
      const candidates: { x: number; y: number; delay: number }[] = []
      for (let y = 0; y < sampleHeight; y += 1) {
        for (let x = 0; x < sampleWidth; x += 1) {
          const i = (y * sampleWidth + x) * 4
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], a = pixels[i + 3]
          const chroma = Math.max(r, g, b) - Math.min(r, g, b)
          const brightness = (r + g + b) / 3
          if (a > 120 && (brightness < 238 || chroma > 18) && Math.random() < 0.7) {
            candidates.push({ x: imageLeft + (x / sampleWidth) * drawnWidth, y: (y / sampleHeight) * drawnHeight, delay: Math.random() * 350 })
          }
        }
      }
      const started = performance.now()
      const phaseOne = 3000
      const scanStart = 3400
      const scanEnd = 5400
      const draw = (now: number) => {
        const elapsed = now - started
        context.clearRect(0, 0, width, height)
        if (elapsed < phaseOne) {
          const progress = Math.min(1, elapsed / phaseOne)
          for (const point of candidates) {
            const local = Math.max(0, Math.min(1, (elapsed - point.delay) / (phaseOne - point.delay)))
            const ease = 1 - Math.pow(1 - local, 3)
            const x = point.x + (Math.random() - 0.5) * (1 - ease) * width * 0.72
            const y = point.y + (Math.random() - 0.5) * (1 - ease) * height * 0.8
            context.fillStyle = '#111111'
            context.beginPath()
            context.arc(x, y, 0.9, 0, Math.PI * 2)
            context.fill()
          }
          setStatus(`> mapping face... ${Math.round(progress * 100)}%`)
          animationRef.current = requestAnimationFrame(draw)
          return
        }
        if (elapsed < scanEnd) {
          const scan = Math.max(0, Math.min(1, (elapsed - scanStart) / (scanEnd - scanStart)))
          const line = scan * height
          context.drawImage(image, imageLeft, 0, drawnWidth, drawnHeight)
          context.save()
          context.beginPath()
          context.rect(0, line, width, height - line)
          context.clip()
          context.fillStyle = '#fafaf8'
          context.fillRect(0, line, width, height - line)
          for (const point of candidates) {
            context.fillStyle = '#111111'
            context.beginPath()
            context.arc(point.x, point.y, 0.9, 0, Math.PI * 2)
            context.fill()
          }
          context.restore()
          const glitch = 2 + Math.random() * 9
          context.fillStyle = '#111111'
          context.fillRect(0, Math.max(0, line - glitch / 2), width, Math.min(glitch, height))
          setStatus('> verifying identity...')
          animationRef.current = requestAnimationFrame(draw)
          return
        }
        context.clearRect(0, 0, width, height)
        context.drawImage(image, imageLeft, 0, drawnWidth, drawnHeight)
        const finalPixels = context.getImageData(0, 0, canvas.width, canvas.height)
        for (let i = 0; i < finalPixels.data.length; i += 4) {
          const r = finalPixels.data[i], g = finalPixels.data[i + 1], b = finalPixels.data[i + 2]
          if (r > 244 && g > 244 && b > 242 && Math.max(r, g, b) - Math.min(r, g, b) < 18) {
            finalPixels.data[i] = 250
            finalPixels.data[i + 1] = 250
            finalPixels.data[i + 2] = 248
          }
        }
        context.putImageData(finalPixels, 0, 0)
        setStatus('> identity verified ✓')
        setRevealed(true)
        setImageFallback(false)
        animationRef.current = null
      }
      setStatus('> mapping face... 0%')
      animationRef.current = requestAnimationFrame(draw)
    } catch {
      context.clearRect(0, 0, width, height)
      setStatus('> identity verified ✓')
      setImageFallback(true)
      setRevealed(true)
      animationRef.current = null
    }
  }, [])

  useEffect(() => {
    setMotionReady(true)
    const image = portraitRef.current
    if (!image) return
    const start = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setStatus('> identity verified ✓')
        setImageFallback(true)
        setRevealed(true)
        return
      }
      runReveal()
    }
    if (image.complete && image.naturalWidth) start()
    else image.addEventListener('load', start, { once: true })
    return () => {
      image.removeEventListener('load', start)
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    }
  }, [runReveal])

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.reveal-section')
    if (!('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Auwalbussines home"><ShieldMark /><span>Auwalbussines</span></a>
        <a className="talk-button" href="#contact">Let&apos;s Talk</a>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy" data-visible={revealed}>
          <span className="hello-chip"><span className="chip-dot" />Hello, I&apos;m</span>
          <h1>Auwalbussines <span>Cyber Security</span> Expert</h1>
          <p className="hero-intro">I find and fix security issues, build secure systems, and explore the Web3 ecosystem.</p>
          <div className="hero-actions"><a className="button button-primary" href="#portfolio">View My Work</a><a className="button button-outline" href="#">Download CV</a></div>
        </div>
        <div className="portrait-wrap" aria-label="Portrait identity reveal">
          <img ref={portraitRef} className={`portrait ${imageFallback ? 'portrait-fallback' : revealed ? 'portrait-final' : ''}`} src={portraitUrl} alt="Portrait of Auwalbussines" crossOrigin="anonymous" />
          <canvas ref={canvasRef} className="identity-canvas" aria-hidden="true" />
        </div>
        <div className={`hero-bottom ${motionReady ? 'motion-ready' : ''}`}>
          <p className="terminal-status" aria-live="polite">{status}</p>
          <button className="replay-button" onClick={runReveal} type="button"><span className="replay-icon" aria-hidden="true">↻</span> Replay</button>
        </div>
      </section>

      <section className="content-section about reveal-section" id="about">
        <p className="terminal-label">&gt; about.me</p>
        <div className="section-body">
          <h2>Who <span>am</span> I?</h2>
          <div className="about-copy"><p>I&apos;m Auwalbussines, a cyber security enthusiast focused on finding and fixing security issues.</p><p>I enjoy building secure systems and exploring the evolving Web3 ecosystem with a practical, curious mindset.</p><div className="info-chips"><span>Cyber Security</span><span>Secure Systems</span><span>Web3</span></div><a className="button button-outline small-button" href="#">Download CV</a></div>
        </div>
      </section>

      <section className="content-section reveal-section" id="skills">
        <p className="terminal-label">&gt; skills.list</p>
        <div className="section-body"><h2>Areas of <span>focus</span></h2><div className="skills-grid">{skills.map((skill) => <article className="skill-card" key={skill.title}><span className="skill-icon" aria-hidden="true">{skill.icon}</span><h3>{skill.title}</h3><p>{skill.description}</p></article>)}</div></div>
      </section>

      <section className="content-section reveal-section" id="portfolio">
        <p className="terminal-label">&gt; portfolio.index</p>
        <div className="section-body"><h2>Selected <span>work</span></h2><div className="projects-grid">{projects.map((project, index) => <article className="project-card" key={project.title}><div className={`project-art project-art-${index + 1}`} aria-hidden="true"><span className="art-mark">{index === 0 ? '01 / REVIEW' : index === 1 ? 'SYSTEM / 02' : 'WEB3 / NOTES'}</span><div className="art-lines" /></div><div className="project-info"><h3>{project.title}</h3><p>{project.description}</p><div className="tag-row">{project.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div><a href="#" className="view-link">View <span aria-hidden="true">↗</span></a></div></article>)}</div></div>
      </section>

      <footer className="footer reveal-section" id="contact"><p className="terminal-label">&gt; contact.open</p><div className="footer-content"><p>Have a project or security question in mind?</p><a className="button button-primary" href="#">Let&apos;s Talk <span aria-hidden="true">↗</span></a><small>© {new Date().getFullYear()} Auwalbussines</small></div></footer>
    </main>
  )
}
