'use client'

import { useState } from 'react'
import { BookOpen, Download, Loader2 } from 'lucide-react'
import { generateKindleBook } from './actions'

interface Chapter {
  title: string
  content: string
}

interface BookData {
  title: string
  author: string
  chapters: Chapter[]
  metadata: {
    totalPages: number
    wordCount: number
    chapterCount: number
  }
}

export default function Home() {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    genre: 'fiction',
    topic: '',
    targetPages: '20',
    tone: 'professional',
    targetAudience: '',
  })

  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [bookData, setBookData] = useState<BookData | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGenerating(true)
    setProgress(0)
    setStatus('Initializing book generation...')
    setError('')
    setBookData(null)

    try {
      setProgress(10)
      setStatus('Planning book structure...')

      const result = await generateKindleBook(formData)

      setProgress(100)
      setStatus('Book generated successfully!')
      setBookData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate book')
      setStatus('')
    } finally {
      setGenerating(false)
    }
  }

  const downloadAsPDF = () => {
    if (!bookData) return

    // Create downloadable text file with proper formatting
    let content = `${bookData.title}\n`
    content += `By ${bookData.author}\n\n`
    content += `${'='.repeat(50)}\n\n`

    bookData.chapters.forEach((chapter, idx) => {
      content += `\n\n${chapter.title}\n\n`
      content += chapter.content + '\n'
      if (idx < bookData.chapters.length - 1) {
        content += `\n${'='.repeat(50)}\n`
      }
    })

    content += `\n\n${'='.repeat(50)}\n`
    content += `\nBook Metadata:\n`
    content += `Total Pages: ${bookData.metadata.totalPages}\n`
    content += `Word Count: ${bookData.metadata.wordCount}\n`
    content += `Chapters: ${bookData.metadata.chapterCount}\n`

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${bookData.title.replace(/[^a-z0-9]/gi, '_')}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">
          <BookOpen style={{ display: 'inline', marginRight: '1rem' }} />
          Kindle Book Generator AI
        </h1>
        <p className="subtitle">
          Create professional Kindle-ready books (10-30 pages) in minutes
        </p>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid">
            <div className="form-group">
              <label className="form-label">Book Title *</label>
              <input
                type="text"
                className="form-input"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                placeholder="Enter book title"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Author Name *</label>
              <input
                type="text"
                className="form-input"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                required
                placeholder="Your name"
              />
            </div>
          </div>

          <div className="grid">
            <div className="form-group">
              <label className="form-label">Genre *</label>
              <select
                className="form-select"
                value={formData.genre}
                onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                required
              >
                <option value="fiction">Fiction</option>
                <option value="non-fiction">Non-Fiction</option>
                <option value="self-help">Self-Help</option>
                <option value="business">Business</option>
                <option value="educational">Educational</option>
                <option value="guide">How-To Guide</option>
                <option value="children">Children's</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Target Pages *</label>
              <select
                className="form-select"
                value={formData.targetPages}
                onChange={(e) => setFormData({ ...formData, targetPages: e.target.value })}
                required
              >
                <option value="10">10 pages</option>
                <option value="15">15 pages</option>
                <option value="20">20 pages</option>
                <option value="25">25 pages</option>
                <option value="30">30 pages</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Topic/Theme *</label>
            <textarea
              className="form-textarea"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              required
              placeholder="Describe the main topic, theme, or story of your book..."
            />
          </div>

          <div className="grid">
            <div className="form-group">
              <label className="form-label">Writing Tone</label>
              <select
                className="form-select"
                value={formData.tone}
                onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="academic">Academic</option>
                <option value="inspirational">Inspirational</option>
                <option value="humorous">Humorous</option>
                <option value="dramatic">Dramatic</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Target Audience</label>
              <input
                type="text"
                className="form-input"
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                placeholder="e.g., Young adults, entrepreneurs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={generating}
          >
            {generating ? (
              <>
                <Loader2 className="spinner" />
                Generating Book...
              </>
            ) : (
              <>
                <BookOpen size={20} />
                Generate Kindle Book
              </>
            )}
          </button>
        </form>

        {generating && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="status-text">{status}</p>
          </div>
        )}
      </div>

      {bookData && (
        <div className="card">
          <h2 className="chapter-title" style={{ textAlign: 'center', marginBottom: '2rem' }}>
            📖 Your Book is Ready!
          </h2>

          <div className="grid">
            <div className="info-card">
              <div className="info-label">Pages</div>
              <div className="info-value">{bookData.metadata.totalPages}</div>
            </div>
            <div className="info-card">
              <div className="info-label">Words</div>
              <div className="info-value">{bookData.metadata.wordCount.toLocaleString()}</div>
            </div>
            <div className="info-card">
              <div className="info-label">Chapters</div>
              <div className="info-value">{bookData.metadata.chapterCount}</div>
            </div>
          </div>

          <button
            onClick={downloadAsPDF}
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', marginBottom: '2rem' }}
          >
            <Download size={20} />
            Download Book (.txt)
          </button>

          <div className="book-preview">
            <h3 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', color: '#2d3748' }}>
              {bookData.title}
            </h3>
            <p style={{ fontSize: '1.1rem', color: '#718096', marginBottom: '2rem' }}>
              by {bookData.author}
            </p>

            {bookData.chapters.map((chapter, idx) => (
              <div key={idx} className="chapter">
                <h4 className="chapter-title">{chapter.title}</h4>
                <p className="chapter-content">{chapter.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
