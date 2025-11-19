'use server'

import { Anthropic } from '@anthropic-ai/sdk'

interface FormData {
  title: string
  author: string
  genre: string
  topic: string
  targetPages: string
  tone: string
  targetAudience: string
}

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

export async function generateKindleBook(formData: FormData): Promise<BookData> {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  })

  const targetPages = parseInt(formData.targetPages)
  const wordsPerPage = 250
  const targetWords = targetPages * wordsPerPage
  const chaptersCount = Math.max(3, Math.min(8, Math.floor(targetPages / 3)))
  const wordsPerChapter = Math.floor(targetWords / chaptersCount)

  const prompt = `You are a professional book writer. Generate a complete ${formData.genre} book with the following specifications:

Title: ${formData.title}
Author: ${formData.author}
Genre: ${formData.genre}
Topic/Theme: ${formData.topic}
Target Length: ${targetPages} pages (~${targetWords} words)
Number of Chapters: ${chaptersCount}
Words per Chapter: ~${wordsPerChapter}
Tone: ${formData.tone}
${formData.targetAudience ? `Target Audience: ${formData.targetAudience}` : ''}

IMPORTANT GUIDELINES FOR KINDLE PUBLISHING:
1. Create ${chaptersCount} complete chapters, each approximately ${wordsPerChapter} words
2. Each chapter must have a clear title and well-structured content
3. Use proper paragraph breaks for readability
4. Include an introduction chapter and conclusion chapter
5. Ensure content is engaging, original, and professionally written
6. The tone should be ${formData.tone}
7. Total book should be between ${targetWords - 500} and ${targetWords + 500} words

Return your response in the following JSON format:
{
  "chapters": [
    {
      "title": "Chapter title here",
      "content": "Full chapter content here with proper paragraphs..."
    }
  ]
}

Generate the complete book now with all ${chaptersCount} chapters fully written.`

  const message = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 16000,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  })

  const responseText = message.content[0].type === 'text' ? message.content[0].text : ''

  // Extract JSON from response
  const jsonMatch = responseText.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Failed to parse book content')
  }

  const bookContent = JSON.parse(jsonMatch[0])

  // Calculate actual metrics
  const totalWords = bookContent.chapters.reduce(
    (sum: number, ch: Chapter) => sum + ch.content.split(/\s+/).length,
    0
  )
  const actualPages = Math.round(totalWords / wordsPerPage)

  return {
    title: formData.title,
    author: formData.author,
    chapters: bookContent.chapters,
    metadata: {
      totalPages: actualPages,
      wordCount: totalWords,
      chapterCount: bookContent.chapters.length,
    },
  }
}
