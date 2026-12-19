import { PromptTemplate } from '@/types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'explain-simple',
    title: 'Explain Something Simply',
    description: 'Get a clear, easy-to-understand explanation with a real-life example.',
    category: 'Learning',
    prompt: 'Explain how the internet works in simple, easy-to-understand words with a real-life example.',
  },
  {
    id: 'write-email',
    title: 'Write a Quick Email',
    description: 'Draft a polite, short, and clear email for work or school.',
    category: 'Writing',
    prompt: 'Write a short, polite email asking my manager for a quick 15-minute meeting tomorrow to discuss project progress.',
  },
  {
    id: 'help-with-code',
    title: 'Help With Code',
    description: 'Fix bugs, explain errors, or simplify a piece of code.',
    category: 'Coding',
    prompt: 'Show me a simple JavaScript function that checks if a word is a palindrome, and explain each line briefly.',
  },
  {
    id: 'study-plan',
    title: 'Make a 7-Day Plan',
    description: 'Create an easy step-by-step schedule to learn a new skill.',
    category: 'Productivity',
    prompt: 'Create a simple 7-day beginner plan to learn web development (HTML, CSS, JavaScript) with 1 hour per day.',
  },
];
