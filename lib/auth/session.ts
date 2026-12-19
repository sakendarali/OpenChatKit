import { getServerSession } from 'next-auth';
import { authOptions } from './options';

export async function getCurrentUser() {
  try {
    const session = await getServerSession(authOptions);
    return session?.user ?? null;
  } catch {
    return null;
  }
}
