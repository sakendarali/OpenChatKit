export const DEMO_USER = {
  id: 'demo-sakendar-ali',
  name: 'Sakendar Ali',
  email: 'sakendar@openchatkit.dev',
  displayEmail: 'Sakendar@OpenChatKit.dev',
  image: null,
} as const;

export function isDemoLoginEnabled(): boolean {
  return process.env.ENABLE_DEMO_LOGIN !== 'false';
}
