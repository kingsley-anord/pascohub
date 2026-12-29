import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { FieldError } from '@/components/Field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { deletePaper } from './api';

/** For the uploader and admins (FR-PAP-04). Asks first, because it can't be undone. */
export function DeleteButton({ paper }) {
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function remove() {
    setIsDeleting(true);
    setError(null);
    try {
      await deletePaper(paper.id);
      toast.success('Paper deleted');
      navigate('/', { replace: true });
    } catch (failure) {
      setError(failure);
      setIsDeleting(false);
    }
  }

  return (
    <Dialog onOpenChange={() => setError(null)}>
      <DialogTrigger asChild>
        <Button variant="outline" className="text-error">
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this paper?</DialogTitle>
          <DialogDescription>
            Its pages, upvotes and the stars it earned go too. This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        {error && <FieldError>{error.message}</FieldError>}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Keep it</Button>
          </DialogClose>
          <Button variant="destructive" isLoading={isDeleting} onClick={remove}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
