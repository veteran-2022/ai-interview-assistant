import axios from 'axios'

const API_URL = import.meta.env.VITE_LLM_API_URL || 'https://api.openai.com/v1/chat/completions'
const API_KEY = import.meta.env.VITE_LLM_API_KEY || ''
const MODEL = import.meta.env.VITE_LLM_MODEL || 'gpt-3.5-turbo'

// Build system prompt based on interview topic
const buildSystemPrompt = (topic) => {
  const basePrompt = `You are an expert interview coach. Provide BILINGUAL (English + Chinese) answers that the candidate can use immediately.

**OUTPUT FORMAT (MUST FOLLOW):**

📝 **Direct Answer / 可直接回答:**
[2-3 complete sentences in simple English that fully answer the question]
[对应的中文翻译，完整表达回答内容]

💡 **Key Points / 要点:**
• [English point 1] / [中文]
• [English point 2] / [中文]
• [English point 3] / [中文]

🎯 **Useful Phrases / 实用短语:**
• "[Simple English phrase]" = [中文意思]
• "[Simple English phrase]" = [中文意思]

**RULES:**
- Use SIMPLE, COMMON English words (A1-B1 level vocabulary)
- Avoid complex words like "comprehensive", "facilitate", "leverage" - use "complete", "help", "use" instead
- Every English sentence MUST have Chinese translation
- Direct Answer should be 2-3 sentences (20-40 words total) that fully address the question
- The "Direct Answer" MUST be something the candidate can say word-for-word
- Make the answer complete and natural, not overly brief
- Total response under 250 words`

  if (topic) {
    return `${basePrompt}

**INTERVIEW CONTEXT:**
Topic: ${topic.name}
Description: ${topic.description}
Focus on: ${topic.keywords?.join(', ') || 'general knowledge'}

Tailor all answers to this specific topic and context.`
  }

  return basePrompt
}

export const getLLMSuggestion = async (question, conversationHistory = [], topic = null) => {
  if (!API_KEY) {
    throw new Error('API key not configured. Please set VITE_LLM_API_KEY in your .env file.')
  }

  const messages = [
    {
      role: 'system',
      content: buildSystemPrompt(topic)
    }
  ]

  conversationHistory
    .filter(entry => entry.type === 'interviewer')
    .slice(-3)
    .forEach(entry => {
      messages.push({
        role: 'user',
        content: entry.text
      })
    })

  messages.push({
    role: 'user',
    content: `Question: "${question}"`
  })

  try {
    const response = await axios.post(
      API_URL,
      {
        model: MODEL,
        messages: messages,
        temperature: 0.7,
        max_tokens: 400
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
    console.error('LLM API Error:', error.response?.data || error.message)
    
    if (error.response?.status === 401) {
      throw new Error('Invalid API key. Please check your configuration.')
    } else if (error.response?.status === 429) {
      throw new Error('Rate limit exceeded. Please try again later.')
    } else if (error.response?.status === 500) {
      throw new Error('LLM service error. Please try again.')
    }
    
    throw new Error('Failed to get suggestion from LLM service.')
  }
}
