'use client';

import { useState, useTransition } from 'react';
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
import { Checkbox } from './ui/checkbox';
import { createTodo, updateTodo } from '@/app/actions/todos';
import { Todo, Tag } from '@/lib/schema';
import { useToast } from '@/hooks/use-toast';

interface TodoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  todo?:
    | (Todo & {
        todoTags: Array<{
          tag: Tag;
        }>;
      })
    | null;
  tags: Tag[];
}

export function TodoDialog({
  open,
  onOpenChange,
  todo,
  tags,
}: TodoDialogProps) {
  const [isPending, startTransition] = useTransition();
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(
    todo?.todoTags.map((tt) => tt.tag.id) || []
  );
  const { toast } = useToast();

  function handleSubmit(formData: FormData) {
    // Add selected tags to form data
    selectedTagIds.forEach((id) => {
      formData.append('tagIds', id.toString());
    });

    startTransition(async () => {
      try {
        if (todo) {
          await updateTodo(todo.id, formData);
          toast({ title: 'Todo updated successfully' });
        } else {
          await createTodo(formData);
          toast({ title: 'Todo created successfully' });
        }
        onOpenChange(false);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to save todo',
          variant: 'destructive',
        });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <form action={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{todo ? 'Edit Todo' : 'Create Todo'}</DialogTitle>
            <DialogDescription>
              {todo
                ? 'Make changes to your todo'
                : 'Add a new todo to your list'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                defaultValue={todo?.title}
                placeholder="Buy groceries"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                defaultValue={todo?.description || ''}
                placeholder="Milk, eggs, bread..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                name="dueDate"
                type="date"
                defaultValue={
                  todo?.dueDate
                    ? new Date(todo.dueDate).toISOString().split('T')[0]
                    : ''
                }
              />
            </div>
            {tags.length > 0 && (
              <div className="grid gap-2">
                <Label>Tags</Label>
                <div className="space-y-2">
                  {tags.map((tag) => (
                    <div key={tag.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tag-${tag.id}`}
                        checked={selectedTagIds.includes(tag.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTagIds([...selectedTagIds, tag.id]);
                          } else {
                            setSelectedTagIds(
                              selectedTagIds.filter((id) => id !== tag.id)
                            );
                          }
                        }}
                      />
                      <label
                        htmlFor={`tag-${tag.id}`}
                        className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: tag.color }}
                        />
                        {tag.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
              {isPending ? 'Saving...' : todo ? 'Save Changes' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
