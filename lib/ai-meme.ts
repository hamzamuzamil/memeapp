import axios from 'axios'

// AI Meme Generation Service
export class MemeGenerationService {
  private supermemeApiKey: string
  private signumApiKey: string

  constructor() {
    this.supermemeApiKey = process.env.SUPERMEME_API_KEY || ''
    this.signumApiKey = process.env.SIGNUM_API_KEY || ''
  }

  /**
   * Generate meme from image using AI
   */
  async generateMemeFromImage(
    imageUrl: string,
    language: string = 'en',
    region: string = 'global'
  ): Promise<{ caption: string; templateId?: string }> {
    try {
      // Try Supermeme.ai first
      if (this.supermemeApiKey) {
        const response = await axios.post(
          'https://api.supermeme.ai/v1/memes',
          {
            image_url: imageUrl,
            language,
            region,
          },
          {
            headers: {
              'Authorization': `Bearer ${this.supermemeApiKey}`,
              'Content-Type': 'application/json',
            },
          }
        )
        return {
          caption: response.data.caption || response.data.text || '',
          templateId: response.data.template_id,
        }
      }

      // Fallback: Use a simple AI model or template-based approach
      return this.fallbackImageRecognition(imageUrl, language)
    } catch (error) {
      console.error('Error generating meme from image:', error)
      return this.fallbackImageRecognition(imageUrl, language)
    }
  }

  /**
   * Generate meme from text description
   */
  async generateMemeFromText(
    description: string,
    language: string = 'en',
    region: string = 'global'
  ): Promise<{ caption: string; templateId?: string; imageUrl?: string }> {
    try {
      // Try Supermeme.ai
      if (this.supermemeApiKey) {
        const response = await axios.post(
          'https://api.supermeme.ai/v1/memes/text-to-meme',
          {
            text: description,
            language,
            region,
          },
          {
            headers: {
              'Authorization': `Bearer ${this.supermemeApiKey}`,
              'Content-Type': 'application/json',
            },
          }
        )
        return {
          caption: response.data.caption || description,
          templateId: response.data.template_id,
          imageUrl: response.data.image_url,
        }
      }

      // Fallback: Use template-based generation
      return this.fallbackTextToMeme(description, language)
    } catch (error) {
      console.error('Error generating meme from text:', error)
      return this.fallbackTextToMeme(description, language)
    }
  }

  /**
   * Get trending meme templates
   */
  async getTrendingTemplates(
    region: string = 'global',
    language: string = 'en'
  ): Promise<Array<{ id: string; name: string; imageUrl: string }>> {
    try {
      if (this.supermemeApiKey) {
        const response = await axios.get(
          `https://api.supermeme.ai/v1/templates/trending`,
          {
            params: { region, language },
            headers: {
              'Authorization': `Bearer ${this.supermemeApiKey}`,
            },
          }
        )
        return response.data.templates || []
      }
    } catch (error) {
      console.error('Error fetching trending templates:', error)
    }

    // Fallback: Return popular meme templates
    return this.getDefaultTemplates()
  }

  /**
   * Fallback image recognition (simple keyword-based)
   */
  private async fallbackImageRecognition(
    imageUrl: string,
    language: string
  ): Promise<{ caption: string; templateId?: string }> {
    // This would ideally use a vision API, but for now we'll use generic captions
    const captions: Record<string, string[]> = {
      en: [
        'When you see it',
        'That moment when',
        'This is fine',
        'But wait, there\'s more',
        'Plot twist',
      ],
      ur: [
        'جب تم دیکھو',
        'وہ لمحہ جب',
        'یہ ٹھیک ہے',
        'لیکن انتظار کرو',
        'کہانی کا موڑ',
      ],
      hi: [
        'जब आप इसे देखते हैं',
        'वह पल जब',
        'यह ठीक है',
        'लेकिन रुको',
        'कहानी का मोड़',
      ],
      ar: [
        'عندما تراه',
        'تلك اللحظة عندما',
        'هذا جيد',
        'لكن انتظر',
        'منعطف القصة',
      ],
    }

    const langCaptions = captions[language] || captions.en
    const randomCaption = langCaptions[Math.floor(Math.random() * langCaptions.length)]

    return {
      caption: randomCaption,
    }
  }

  /**
   * Fallback text to meme generation
   */
  private async fallbackTextToMeme(
    description: string,
    language: string
  ): Promise<{ caption: string; templateId?: string }> {
    // Simple processing: extract key phrases and create meme-worthy caption
    const processedCaption = this.processTextForMeme(description, language)
    return {
      caption: processedCaption,
    }
  }

  /**
   * Process text to make it meme-worthy
   */
  private processTextForMeme(text: string, language: string): string {
    // Add meme-style formatting
    const prefixes: Record<string, string[]> = {
      en: ['Me when', 'That moment when', 'POV:', 'When you', 'Plot twist:'],
      ur: ['میں جب', 'وہ لمحہ جب', 'POV:', 'جب آپ', 'کہانی کا موڑ:'],
      hi: ['मैं जब', 'वह पल जब', 'POV:', 'जब आप', 'कहानी का मोड़:'],
      ar: ['عندما', 'تلك اللحظة عندما', 'POV:', 'عندما', 'منعطف القصة:'],
    }

    const langPrefixes = prefixes[language] || prefixes.en
    const prefix = langPrefixes[Math.floor(Math.random() * langPrefixes.length)]

    // Limit text length
    const maxLength = 100
    const truncatedText = text.length > maxLength ? text.substring(0, maxLength) + '...' : text

    return `${prefix} ${truncatedText}`
  }

  /**
   * Get default meme templates
   */
  private getDefaultTemplates(): Array<{ id: string; name: string; imageUrl: string }> {
    return [
      {
        id: 'drake',
        name: 'Drake Pointing',
        imageUrl: 'https://i.imgflip.com/1bhk.jpg',
      },
      {
        id: 'distracted-boyfriend',
        name: 'Distracted Boyfriend',
        imageUrl: 'https://i.imgflip.com/1ur9b0.jpg',
      },
      {
        id: 'expanding-brain',
        name: 'Expanding Brain',
        imageUrl: 'https://i.imgflip.com/1jhl6s.jpg',
      },
      {
        id: 'change-my-mind',
        name: 'Change My Mind',
        imageUrl: 'https://i.imgflip.com/24y43o.jpg',
      },
      {
        id: 'this-is-fine',
        name: 'This Is Fine',
        imageUrl: 'https://i.imgflip.com/26am.jpg',
      },
    ]
  }

  /**
   * Moderate content for inappropriate material
   */
  async moderateContent(text: string): Promise<{ safe: boolean; reason?: string }> {
    // Basic keyword filtering
    const inappropriateKeywords = [
      'hate',
      'violence',
      'discrimination',
      // Add more as needed
    ]

    const lowerText = text.toLowerCase()
    const hasInappropriateContent = inappropriateKeywords.some((keyword) =>
      lowerText.includes(keyword)
    )

    if (hasInappropriateContent) {
      return { safe: false, reason: 'Contains inappropriate content' }
    }

    return { safe: true }
  }
}

export const memeGenerationService = new MemeGenerationService()
