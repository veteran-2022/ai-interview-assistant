import axios from 'axios'

const API_URL = import.meta.env.VITE_LLM_API_URL || 'https://api.openai.com/v1/chat/completions'
const API_KEY = import.meta.env.VITE_LLM_API_KEY || ''
const MODEL = import.meta.env.VITE_LLM_MODEL || 'gpt-3.5-turbo'

// Translate English to Chinese using LLM
export const translateToChineseWithLLM = async (text) => {
  if (!API_KEY || !text.trim()) {
    return null
  }

  try {
    const response = await axios.post(
      API_URL,
      {
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: '你是一个专业的英中翻译。只输出翻译结果，不要任何解释或额外内容。保持翻译简洁准确。'
          },
          {
            role: 'user',
            content: `翻译成中文：${text}`
          }
        ],
        temperature: 0.3,
        max_tokens: 200
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        }
      }
    )

    return response.data.choices[0].message.content.trim()
  } catch (error) {
    console.error('Translation error:', error)
    return null
  }
}

// Simple translation cache to avoid repeated API calls
const translationCache = new Map()

export const translateWithCache = async (text) => {
  const cacheKey = text.trim().toLowerCase()
  
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)
  }
  
  const translation = await translateToChineseWithLLM(text)
  
  if (translation) {
    translationCache.set(cacheKey, translation)
  }
  
  return translation
}
