'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Sparkles, Globe, Type } from 'lucide-react'
import LottieLoader from '@/components/lottie-loader'
import ButtonLottieLoader from '@/components/button-lottie-loader'
import { Button } from '@/components/ui/button'
import { languages, regions } from '@/lib/utils'
import toast from 'react-hot-toast'
import { createClientSupabase, SUPABASE_BUCKET } from '@/lib/supabase'
import { memeGenerationService } from '@/lib/ai-meme'
import { composeMemeImage } from '@/lib/canvas-meme'
import MemePreview from './meme-preview'
import SocialShare from './social-share'

export default function MemeGenerator() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [textDescription, setTextDescription] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [selectedRegion, setSelectedRegion] = useState('global')
  const [inputMode, setInputMode] = useState<'image' | 'text'>('image')
  const [generating, setGenerating] = useState(false)
  const [generatedMeme, setGeneratedMeme] = useState<{
    imageUrl: string
    caption: string
    id?: string
  } | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file (JPG, PNG)')
        return
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size should be less than 10MB')
        return
      }

      setSelectedImage(file)
      const reader = new FileReader()
      reader.onload = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png'],
    },
    maxFiles: 1,
  })

  const handleGenerateMeme = async () => {
    if (inputMode === 'image' && !selectedImage) {
      toast.error('Please upload an image first')
      return
    }

    if (inputMode === 'text' && !textDescription.trim()) {
      toast.error('Please enter a description')
      return
    }

    setGenerating(true)
    try {
      const supabase = createClientSupabase()
      let imageUrl = imagePreview || ''

      // Upload image if provided
      if (selectedImage && inputMode === 'image') {
        const fileExt = selectedImage.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const { data, error } = await supabase.storage
          .from(SUPABASE_BUCKET)
          .upload(fileName, selectedImage)

        if (error) {
          // Provide a clear, actionable message for missing bucket
          if (typeof error.message === 'string' && error.message.toLowerCase().includes('bucket')) {
            toast.error(`Storage bucket "${SUPABASE_BUCKET}" not found. Create it in Supabase → Storage (make it Public).`)
          }
          throw error
        }

        const { data: urlData } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(data.path)
        imageUrl = urlData.publicUrl
      }

      // Generate meme (compose locally so we always produce an image)
      let result
      if (inputMode === 'image') {
        // Compose user image into a random template
        const composedDataUrl = await composeMemeImage({ overlayImage: selectedImage, caption: '' })
        imageUrl = composedDataUrl
        result = { caption: await memeGenerationService.generateMemeFromImage(imageUrl, selectedLanguage, selectedRegion).then(r => r.caption).catch(() => '') }
      } else {
        const cap = textDescription.trim()
        const composedDataUrl = await composeMemeImage({ caption: cap })
        imageUrl = composedDataUrl
        result = { caption: cap }
      }

      // Moderate content
      const moderation = await memeGenerationService.moderateContent(result.caption)
      if (!moderation.safe) {
        toast.error('Generated content contains inappropriate material. Please try again.')
        setGenerating(false)
        return
      }

      // Save to database
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: meme, error } = await supabase
          .from('memes')
          .insert({
            user_id: user.id,
            image_url: imageUrl,
            caption: result.caption,
            template_id: result.templateId,
            language: selectedLanguage,
            region: selectedRegion,
            moderation_status: 'pending',
          })
          .select()
          .single()

        if (error) throw error

        setGeneratedMeme({
          imageUrl,
          caption: result.caption,
          id: meme.id,
        })

        // Add to history
        await supabase.from('meme_history').insert({
          user_id: user.id,
          meme_id: meme.id,
        })
      } else {
        // Guest mode - just show preview
        setGeneratedMeme({
          imageUrl: imageUrl || '/placeholder-meme.jpg',
          caption: result.caption,
        })
      }

      toast.success('Meme generated successfully!')
    } catch (error: any) {
      console.error('Error generating meme:', error)
      toast.error(error.message || 'Failed to generate meme. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleReset = () => {
    setSelectedImage(null)
    setImagePreview(null)
    setTextDescription('')
    setGeneratedMeme(null)
  }

  return (
    <section id="meme-generator" className="py-16 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Generate Your Meme
            </h2>
            <p className="text-muted-foreground text-lg">
              Choose your input method and let AI create hilarious memes for you
            </p>
          </motion.div>

          {/* Input Mode Toggle */}
          <div className="flex justify-center mb-8">
            <div className="bg-secondary rounded-lg p-1 flex gap-2">
              <Button
                variant={inputMode === 'image' ? 'default' : 'ghost'}
                onClick={() => {
                  setInputMode('image')
                  handleReset()
                }}
                className="flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload Image
              </Button>
              <Button
                variant={inputMode === 'text' ? 'default' : 'ghost'}
                onClick={() => {
                  setInputMode('text')
                  handleReset()
                }}
                className="flex items-center gap-2"
              >
                <Type className="w-4 h-4" />
                Describe Product
              </Button>
            </div>
          </div>

          {/* Language and Region Selection */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-input bg-background"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Region
              </label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-input bg-background"
              >
                {regions.map((region) => (
                  <option key={region.code} value={region.code}>
                    {region.flag} {region.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Input Section */}
          {inputMode === 'image' ? (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
                isDragActive
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50 hover:bg-secondary/50'
              }`}
            >
              <input {...getInputProps()} />
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-64 mx-auto rounded-lg mb-4"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleReset()
                    }}
                    className="absolute top-2 right-2"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">
                    {isDragActive ? 'Drop the image here' : 'Drag & drop an image here'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse (JPG, PNG - max 10MB)
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="mb-8">
              <label className="block text-sm font-medium mb-2">
                Describe your product or service
              </label>
              <textarea
                value={textDescription}
                onChange={(e) => setTextDescription(e.target.value)}
                placeholder="E.g., A revolutionary app that helps you organize your life..."
                className="w-full px-4 py-3 rounded-lg border border-input bg-background min-h-[120px] resize-none"
              />
            </div>
          )}

          {/* Generate Button */}
          <div className="flex justify-center mb-8">
            <Button
              onClick={handleGenerateMeme}
              disabled={generating}
              size="lg"
              className="px-8 py-6 text-lg"
            >
              {generating ? (
                <span className="flex items-center gap-2">
                  <ButtonLottieLoader />
                  <span>Generating Meme...</span>
                </span>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Meme
                </>
              )}
            </Button>
          </div>

          {/* Generated Meme Preview */}
          {generatedMeme && (
            <div className="mt-8">
              <MemePreview meme={generatedMeme} />
              <SocialShare meme={generatedMeme} />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
