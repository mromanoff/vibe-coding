'use client';

import { useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { createTag, updateTag } from '@/app/actions/tags';
import { Tag } from '@/lib/schema';
import { useToast } from '@/hooks/use-toast';

interface TagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tag?: Tag | null;
}

export function TagDialog({ open, onOpenChange, tag }: TagDialogProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        if (tag) {
          await updateTag(tag.id, formData);
          toast({ title: 'Tag updated successfully' });
        } else {
          await createTag(formData);
          toast({ title: 'Tag created successfully' });
        }
        onOpenChange(false);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to save tag',
          variant: 'destructive',
        });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form action={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{tag ? 'Edit Tag' : 'Create Tag'}</DialogTitle>
            <DialogDescription>
              {tag
                ? 'Make changes to your tag'
                : 'Add a new tag to organize your todos'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                defaultValue={tag?.name}
                placeholder="Work"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  name="color"
                  type="color"
                  defaultValue={tag?.color || '#3b82f6'}
                  className="h-10 w-20"
                  required
                />
                <Input
                  type="text"
                  value={tag?.color || '#3b82f6'}
                  readOnly
                  className="flex-1"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving...' : tag ? 'Save Changes' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
