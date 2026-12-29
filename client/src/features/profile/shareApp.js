import { toast } from 'sonner';

// The site keeps its first address (D-037).
const APP_URL = 'https://pascohub.vercel.app';

/** Opens the phone's share menu. Where there is none, or it fails, copies the link instead. */
export async function shareApp() {
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'PascoBooks',
        text: 'Past questions and free textbooks.',
        url: APP_URL,
      });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return; // they closed the menu
    }
  }
  try {
    await navigator.clipboard.writeText(APP_URL);
    toast.success('Link copied');
  } catch {
    toast.error("The link couldn't be copied", { description: APP_URL });
  }
}
