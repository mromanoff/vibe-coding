'use client';

import { useState } from 'react';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { toggleTodoComplete, deleteTodo } from '@/app/actions/todos';
import { Todo, Tag } from '@/lib/schema';
import { useToast } from '@/hooks/use-toast';

interface TodoItemProps {
  todo: Todo & {
    todoTags: Array<{
      tag: Tag;
    }>;
  };
  onEdit: (todo: TodoItemProps['todo']) => void;
}

export function TodoItem({ todo, onEdit }: TodoItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  async function handleToggle() {
    try {
      await toggleTodoComplete(todo.id);
      toast({
        title: todo.completed ? 'Todo reopened' : 'Todo completed',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update todo',
        variant: 'destructive',
      });
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this todo?')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteTodo(todo.id);
      toast({
        title: 'Todo deleted',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete todo',
        variant: 'destructive',
      });
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-accent/50">
      <Checkbox
        checked={todo.completed}
        onCheckedChange={handleToggle}
        className="mt-1"
      />
      <div className="flex-1">
        <h3
          className={`font-medium ${todo.completed ? 'text-muted-foreground line-through' : ''}`}
        >
          {todo.title}
        </h3>
        {todo.description && (
          <p className="mt-1 text-sm text-muted-foreground">
            {todo.description}
          </p>
        )}
        {todo.dueDate && (
          <p className="mt-1 text-xs text-muted-foreground">
            Due: {new Date(todo.dueDate).toLocaleDateString()}
          </p>
        )}
        {todo.todoTags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {todo.todoTags.map(({ tag }) => (
              <span
                key={tag.id}
                className="rounded-full px-2 py-1 text-xs"
                style={{
                  backgroundColor: tag.color + '20',
                  color: tag.color,
                }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onEdit(todo)}
          disabled={isDeleting}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
