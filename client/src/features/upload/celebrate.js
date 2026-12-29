import { toast } from 'sonner';

import { startSnowfall } from '@/lib/snowfall';

/** Only for an upload the server has confirmed. The message is also read out by screen readers. */
export function celebrateUpload() {
  toast.success('Paper uploaded successfully');
  startSnowfall();
}
