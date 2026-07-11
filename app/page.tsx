"use client";

import { FormEvent, useMemo, useState } from "react";

type Shelf = "Reading" | "Want to read" | "Finished";
type Book = {
  id: number;
  title: string;
  author: string;
  progress: number;
  page: number;
  pages: number;
  shelf: Shelf;
  genre: string;
  cover: string;
};

const initialBooks: Book[] = [
  { id: 1, title: "The Three-Body Problem", author: "Cixin Liu", progress: 42, page: 168, pages: 400, shelf: "Reading", genre: "Science fiction", cover: "/assets/cover-three-body.webp" },
  { id: 2, title: "Project Hail Mary", author: "Andy Weir", progress: 67, page: 319, pages: 476, shelf: "Reading", genre: "Science fiction", cover: "/assets/cover-hail-mary.webp" },
  { id: 3, title: "Dark Matter", author: "Blake Crouch", progress: 18, page: 61, pages: 342, shelf: "Reading", genre: "Thriller", cover: "/assets/cover-dark-matter.webp" },
  { id: 4, title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", progress: 0, page: 0, pages: 304, shelf: "Want to read", genre: "Science fiction", cover: "" },
  { id: 5, title: "Piranesi", author: "Susanna Clarke", progress: 100, page: 272, pages: 272, shelf: "Finished", genre: "Fantasy", cover: "" },
  { id: 6, title: "The Dispossessed", author: "Ursula K. Le Guin", progress: 0, page: 0, pages: 387, shelf: "Want to read", genre: "Science fiction", cover: "" },
];

const roadmapSeed = [
  { id: 1, title: "Reading streaks", note: "Gentle weekly consistency, without guilt.", stage: "Exploring", votes: 18 },
  { id: 2, title: "Quote garden", note: "Save favourite passages and rediscover them.", stage: "Next", votes: 32 },
  { id: 3, title: "Reading insights", note: "Monthly pace, genres, and completion trends.", stage: "Next", votes: 27 },
  { id: 4, title: "Friends’ shelves", note: "Private, opt-in book sharing.", stage: "Later", votes: 12 },
];

function ProgressRing({ value }: { value: number }) {
  const dash = `${value} ${100 - value}`;
  return (
    <div className="progress-ring" style={{ "--progress": value } as React.CSSProperties} aria-label={`${value}% complete`}>
      <svg viewBox="0 0 42 42" aria-hidden="true">
        <circle className="ring-track" cx="21" cy="21" r="15.9" />
        <circle className="ring-value" cx="21" cy="21" r="15.9" strokeDasharray={dash} strokeDashoffset="25" />
      </svg>
      <span>{value}%</span>
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<"today" | "library" | "roadmap">("today");
  const [books, setBooks] = useState(initialBooks);
  const [activeBookId, setActiveBookId] = useState(1);
  const [draftPage, setDraftPage] = useState(168);
  const [progressOpen, setProgressOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<"All" | Shelf>("All");
  const [roadmap, setRoadmap] = useState(roadmapSeed);
  const [idea, setIdea] = useState("");
  const [toast, setToast] = useState("");

  const activeBook = books.find((book) => book.id === activeBookId) ?? books[0];
  const reading = books.filter((book) => book.shelf === "Reading");
  const visibleBooks = useMemo(() => books.filter((book) => {
    const matchesShelf = shelf === "All" || book.shelf === shelf;
    const haystack = `${book.title} ${book.author} ${book.genre}`.toLowerCase();
    return matchesShelf && haystack.includes(query.toLowerCase());
  }), [books, query, shelf]);

  function openProgress(book: Book) {
    setActiveBookId(book.id);
    setDraftPage(book.page);
    setProgressOpen(true);
  }

  function saveProgress(event: FormEvent) {
    event.preventDefault();
    const page = Math.max(0, Math.min(activeBook.pages, Number(draftPage)));
    const progress = Math.round((page / activeBook.pages) * 100);
    setBooks((current) => current.map((book) => book.id === activeBook.id ? {
      ...book,
      page,
      progress,
      shelf: progress === 100 ? "Finished" : "Reading",
    } : book));
    setProgressOpen(false);
    showToast(progress === 100 ? "Book finished — beautifully done." : "Reading progress updated.");
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  function moveBook(id: number, nextShelf: Shelf) {
    setBooks((current) => current.map((book) => book.id === id ? { ...book, shelf: nextShelf } : book));
    showToast(`Moved to ${nextShelf.toLowerCase()}.`);
  }

  function addIdea(event: FormEvent) {
    event.preventDefault();
    const cleanIdea = idea.trim();
    if (!cleanIdea) return;
    setRoadmap((current) => [...current, { id: Date.now(), title: cleanIdea, note: "New idea to shape together.", stage: "Exploring", votes: 1 }]);
    setIdea("");
    showToast("Idea added to the roadmap.");
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <button className="wordmark" onClick={() => setScreen("today")} aria-label="Leafmark home">Leafmark</button>
        <nav aria-label="Primary navigation">
          {(["today", "library", "roadmap"] as const).map((item) => (
            <button key={item} className={screen === item ? "active" : ""} onClick={() => setScreen(item)}>{item}</button>
          ))}
        </nav>
        <button className="avatar" aria-label="Open profile"><span>S</span></button>
      </header>

      {screen === "today" && (
        <div className="screen today-screen">
          <section className="hero-copy">
            <p className="eyebrow">Your reading life</p>
            <h1>Keep your place.<br />Follow your curiosity.</h1>
            <p className="lede">Track what you’re reading, celebrate quiet progress, and keep your next great read close.</p>
            <button className="primary-button" onClick={() => openProgress(activeBook)}>Update progress <span>→</span></button>
            <img className="hero-art" src="/assets/hero-reading-still-life.webp" alt="Open books, a tea cup, and botanical sprigs" />
          </section>

          <section className="reading-panel">
            <div className="section-heading">
              <div><p className="eyebrow">In progress</p><h2>Currently reading</h2></div>
              <span>{reading.length} books</span>
            </div>
            <div className="reading-list">
              {reading.map((book) => (
                <button className={`reading-row ${activeBookId === book.id ? "selected" : ""}`} key={book.id} onClick={() => openProgress(book)}>
                  <img src={book.cover} alt="" />
                  <div className="book-main">
                    <span className="book-genre">{book.genre}</span>
                    <h3>{book.title}</h3>
                    <p>{book.author} · page {book.page} of {book.pages}</p>
                    <div className="bar"><span style={{ width: `${book.progress}%` }} /></div>
                  </div>
                  <strong>{book.progress}%</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="today-footer">
            <div><span className="stat-number">57</span><span>pages this week</span></div>
            <div><span className="stat-number">8</span><span>books finished this year</span></div>
            <blockquote>“A reader lives a thousand lives before he dies.”<cite>— George R. R. Martin</cite></blockquote>
          </section>
        </div>
      )}

      {screen === "library" && (
        <div className="screen library-screen">
          <section className="library-intro">
            <p className="eyebrow">Your collection</p>
            <h1>A library that moves<br />with your curiosity.</h1>
            <p>Search, filter, and move books between shelves. Changes stay live while you explore this prototype.</p>
          </section>
          <section className="library-workspace">
            <div className="library-tools">
              <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, author, or genre" /></label>
              <div className="shelf-tabs">
                {(["All", "Reading", "Want to read", "Finished"] as const).map((item) => <button key={item} className={shelf === item ? "active" : ""} onClick={() => setShelf(item)}>{item}</button>)}
              </div>
            </div>
            <div className="library-summary"><strong>{visibleBooks.length}</strong> books on this shelf <span>·</span> {books.filter((book) => book.shelf === "Finished").length} finished</div>
            <div className="book-grid">
              {visibleBooks.map((book) => (
                <article className="library-card" key={book.id}>
                  <div className={`mini-cover cover-${book.id}`} style={book.cover ? { backgroundImage: `url(${book.cover})` } : undefined}><span>{book.cover ? "" : book.title.charAt(0)}</span></div>
                  <div className="library-card-copy">
                    <span className="book-genre">{book.genre}</span>
                    <h3>{book.title}</h3>
                    <p>{book.author}</p>
                    <div className="card-bottom">
                      <ProgressRing value={book.progress} />
                      <select aria-label={`Move ${book.title} to shelf`} value={book.shelf} onChange={(event) => moveBook(book.id, event.target.value as Shelf)}>
                        <option>Reading</option><option>Want to read</option><option>Finished</option>
                      </select>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {screen === "roadmap" && (
        <div className="screen roadmap-screen">
          <section className="roadmap-intro">
            <p className="eyebrow">Shape what’s next</p>
            <h1>A thoughtful roadmap,<br />built around readers.</h1>
            <p>Explore ideas, vote for what matters, and add something you wish Leafmark could do.</p>
            <form className="idea-form" onSubmit={addIdea}><input value={idea} onChange={(event) => setIdea(event.target.value)} placeholder="Suggest a future feature…" /><button type="submit">Add idea</button></form>
          </section>
          <section className="roadmap-board">
            {["Exploring", "Next", "Later"].map((stage) => (
              <div className="roadmap-column" key={stage}>
                <div className="column-heading"><h2>{stage}</h2><span>{roadmap.filter((item) => item.stage === stage).length}</span></div>
                {roadmap.filter((item) => item.stage === stage).map((item) => (
                  <article className="idea-card" key={item.id}>
                    <span className="idea-mark">✦</span>
                    <h3>{item.title}</h3>
                    <p>{item.note}</p>
                    <button onClick={() => setRoadmap((current) => current.map((ideaItem) => ideaItem.id === item.id ? { ...ideaItem, votes: ideaItem.votes + 1 } : ideaItem))}>♡ <span>{item.votes}</span></button>
                  </article>
                ))}
              </div>
            ))}
          </section>
        </div>
      )}

      {progressOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setProgressOpen(false)}>
          <section className="progress-modal" role="dialog" aria-modal="true" aria-labelledby="progress-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setProgressOpen(false)} aria-label="Close">×</button>
            <p className="eyebrow">Update progress</p>
            <h2 id="progress-title">Where are you now?</h2>
            <div className="modal-book"><img src={activeBook.cover} alt="" /><div><strong>{activeBook.title}</strong><span>{activeBook.author}</span></div></div>
            <form onSubmit={saveProgress}>
              <label>Current page <span>{draftPage} of {activeBook.pages}</span><input type="range" min="0" max={activeBook.pages} value={draftPage} onChange={(event) => setDraftPage(Number(event.target.value))} /></label>
              <div className="page-input"><input type="number" min="0" max={activeBook.pages} value={draftPage} onChange={(event) => setDraftPage(Number(event.target.value))} /><span>pages</span></div>
              <button className="primary-button" type="submit">Save progress</button>
            </form>
          </section>
        </div>
      )}

      {toast && <div className="toast" role="status">✓ {toast}</div>}
    </main>
  );
}
