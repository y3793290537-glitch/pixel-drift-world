import { Link } from 'react-router-dom'

function Memory() {
  return (
    <main className="memory-page">
      <Link to="/" className="memory-back">
        ← BACK
      </Link>

      <header className="memory-page-header">
        <span>02</span>
        <h1>MEMORY</h1>
        <p>life logs</p>
        <small>things i don't want to forget</small>
      </header>

      <section className="memory-archive" aria-label="Memory archive">
        <h2>MEMORY ARCHIVE</h2>
        <div className="memory-checker-strip" aria-hidden="true"></div>
        <span className="memory-decor memory-decor-rec">REC ●</span>
        <span className="memory-decor memory-decor-date">date: unknown</span>
        <span className="memory-decor memory-decor-loading">
          loading memory...
        </span>
        <span className="memory-decor memory-decor-recovered">
          ✦ fragment recovered
        </span>
        <span className="memory-decor memory-decor-delete">DON'T DELETE ♡</span>

        <article className="memory-entry memory-entry-photo">
          <div className="memory-entry-titlebar">
            <span>01 // summer_2008.jpg</span>
            <span aria-hidden="true">□ ×</span>
          </div>
          <div className="memory-photo-placeholder" aria-hidden="true">
            <span className="memory-photo-sun"></span>
            <span className="memory-photo-horizon"></span>
          </div>
          <footer>
            <strong>summer_2008.jpg</strong>
            <span>warm afternoon / 16:42</span>
          </footer>
        </article>

        <article className="memory-entry memory-entry-note">
          <span className="memory-entry-number">02</span>
          <span className="memory-note-star" aria-hidden="true">
            ✦
          </span>
          <strong>dream_004.txt</strong>
          <p>i saw this place again</p>
        </article>

        <article className="memory-entry memory-entry-video">
          <div className="memory-video-label">
            <span>03</span>
            <span>birthday.mov</span>
          </div>
          <div className="memory-video-screen" aria-hidden="true">
            <span className="memory-video-play"></span>
            <span className="memory-video-time">00:01:37</span>
          </div>
          <div className="memory-progress">
            <span></span>
          </div>
          <small>72% complete</small>
        </article>

        <article className="memory-entry memory-entry-unknown-date">
          <div className="memory-entry-number">04</div>
          <strong>untitled_memory</strong>
          <p>date unknown</p>
          <div className="memory-text-lines" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </article>

        <article className="memory-entry memory-entry-corrupt">
          <div className="memory-corrupt-preview" aria-hidden="true">
            <span>[ FRAGMENT ]</span>
          </div>
          <div>
            <span className="memory-entry-number">05</span>
            <strong>last_seen.png</strong>
            <p>23:58</p>
          </div>
        </article>
      </section>

      <footer className="memory-page-status">
        <span>MEMORY STATUS: ONLINE</span>
        <span>5 fragments found</span>
        <span>last sync: unknown</span>
      </footer>
    </main>
  )
}

export default Memory
