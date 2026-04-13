// Predefined interview topics for different scenarios
export const interviewTopics = [
  {
    id: 'general',
    name: 'General Interview',
    nameZh: '通用面试',
    description: 'General job interview questions and answers',
    keywords: ['experience', 'skills', 'teamwork', 'challenges']
  },
  {
    id: 'graduate-english',
    name: 'Graduate English Oral Interview',
    nameZh: '研究生英语口语面试',
    description: 'English oral examination for graduate school admission',
    keywords: ['academic goals', 'research interests', 'study plans', 'personal introduction']
  },
  {
    id: 'cyber-violence-law',
    name: 'Law & Cyber Violence',
    nameZh: '法律与网络暴力',
    description: 'Discussion about how law punishes cyber violence and online harassment',
    keywords: ['cyber bullying', 'legal punishment', 'online harassment', 'digital crime', 'privacy protection', 'defamation', 'criminal liability']
  },
  {
    id: 'tech-interview',
    name: 'Technical Interview',
    nameZh: '技术面试',
    description: 'Software engineering and technical role interviews',
    keywords: ['coding', 'algorithms', 'system design', 'problem solving']
  },
  {
    id: 'behavioral',
    name: 'Behavioral Interview',
    nameZh: '行为面试',
    description: 'Questions about past experiences and behaviors',
    keywords: ['STAR method', 'teamwork', 'conflict resolution', 'leadership']
  },
  {
    id: 'academic-research',
    name: 'Academic Research Discussion',
    nameZh: '学术研究讨论',
    description: 'Discussion about research methodology and academic topics',
    keywords: ['research methods', 'literature review', 'thesis', 'academic writing']
  }
]

// Allow users to create custom topics
export const createCustomTopic = (name, description, keywords = []) => ({
  id: `custom-${Date.now()}`,
  name,
  nameZh: name,
  description,
  keywords,
  isCustom: true
})
