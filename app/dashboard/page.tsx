'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Tag as TagIcon, LogOut } from 'lucide-react';
import { TodoItem } from '@/components/todo-item';
import { TodoDialog } from '@/components/todo-dialog';
import { TagDialog } from '@/components/tag-dialog';
import { getTodos } from '@/app/actions/todos';
import { getTags, deleteTag } from '@/app/actions/tags';
import { signOut } from '@/app/actions/auth';
import { Todo, Tag } from '@/lib/schema';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type TodoWithTags = Todo & {
  todoTags: Array<{
    tag: Tag;
  }>;
};

export default function DashboardPage() {
  const [todos, setTodos] = useState<TodoWithTags[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagId, setSelectedTagId] = useState<number | undefined>();
  const [todoDialogOpen, setTodoDialogOpen] = useState(false);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoWithTags | null>(null);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const { toast } = useToast();

  async function loadTodos() {
    try {
      const data = await getTodos(selectedTagId);
      setTodos(data as TodoWithTags[]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load todos',
        variant: 'destructive',
      });
    }
  }

  async function loadTags() {
    try {
      const data = await getTags();
      setTags(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load tags',
        variant: 'destructive',
      });
    }
  }

  useEffect(() => {
    loadTodos();
  }, [selectedTagId, todoDialogOpen]);

  useEffect(() => {
    loadTags();
  }, [tagDialogOpen]);

  async function handleDeleteTag(tagId: number) {
    if (!confirm('Are you sure you want to delete this tag?')) {
      return;
    }

    try {
      await deleteTag(tagId);
      toast({ title: 'Tag deleted' });
      loadTags();
      if (selectedTagId === tagId) {
        setSelectedTagId(undefined);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete tag',
        variant: 'destructive',
      });
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-muted/10 p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold">Todoist</h2>
        </div>

        <div className="mb-6">
          <Button
            variant={selectedTagId === undefined ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => setSelectedTagId(undefined)}
          >
            All Todos
          </Button>
        </div>

        <Separator className="my-4" />

        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Tags</h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setEditingTag(null);
              setTagDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-1">
          {tags.map((tag) => (
            <DropdownMenu key={tag.id}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={selectedTagId === tag.id ? 'default' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setSelectedTagId(tag.id)}
                >
                  <span
                    className="mr-2 h-3 w-3 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  {tag.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onClick={() => {
                    setEditingTag(tag);
                    setTagDialogOpen(true);
                  }}
                >
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDeleteTag(tag.id)}>
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
        </div>

        <Separator className="my-4" />

        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => signOut()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold">
              {selectedTagId
                ? tags.find((t) => t.id === selectedTagId)?.name
                : 'All Todos'}
            </h1>
            <Button
              onClick={() => {
                setEditingTodo(null);
                setTodoDialogOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              New Todo
            </Button>
          </div>

          {todos.length === 0 ? (
            <div className="rounded-lg border border-dashed p-12 text-center">
              <TagIcon className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No todos yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Get started by creating your first todo
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onEdit={(todo) => {
                    setEditingTodo(todo);
                    setTodoDialogOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <TodoDialog
        open={todoDialogOpen}
        onOpenChange={setTodoDialogOpen}
        todo={editingTodo}
        tags={tags}
      />

      <TagDialog
        open={tagDialogOpen}
        onOpenChange={setTagDialogOpen}
        tag={editingTag}
      />
    </div>
  );
}
