import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit2, Trash2, Image as ImageIcon, Eye, EyeOff } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { insertPortfolioImageSchema } from '@shared/schema';
import type { PortfolioImage, InsertPortfolioImage } from '@shared/schema';
import { z } from 'zod';

const formSchema = insertPortfolioImageSchema.extend({
  sortOrder: z.string().min(1, "Sort order is required"),
});

type FormData = z.infer<typeof formSchema>;

interface PortfolioManagerProps {
  adminToken: string;
}

export default function PortfolioManager({ adminToken }: PortfolioManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingImage, setEditingImage] = useState<PortfolioImage | null>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      category: '',
      imageUrl: '',
      altText: '',
      isActive: 'true',
      sortOrder: '1',
    },
  });

  // Fetch portfolio images for admin
  const { data: images, isLoading, error } = useQuery({
    queryKey: ['admin-portfolio-images'],
    queryFn: async () => {
      const response = await fetch('/api/portfolio/images', {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch portfolio images');
      }
      
      return response.json() as Promise<PortfolioImage[]>;
    },
    enabled: !!adminToken,
  });

  // Create image mutation
  const createImageMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch('/api/portfolio/images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create portfolio image');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-portfolio-images'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Portfolio image added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add portfolio image.",
        variant: "destructive"
      });
    }
  });

  // Update image mutation
  const updateImageMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormData> }) => {
      const response = await fetch(`/api/portfolio/images/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to update portfolio image');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-portfolio-images'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      setEditingImage(null);
      form.reset();
      toast({
        title: "Success",
        description: "Portfolio image updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update portfolio image.",
        variant: "destructive"
      });
    }
  });

  // Delete image mutation
  const deleteImageMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/portfolio/images/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete portfolio image');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-portfolio-images'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      toast({
        title: "Success",
        description: "Portfolio image deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete portfolio image.",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: FormData) => {
    if (editingImage) {
      updateImageMutation.mutate({ id: editingImage.id, data });
    } else {
      createImageMutation.mutate(data);
    }
  };

  const handleEdit = (image: PortfolioImage) => {
    setEditingImage(image);
    form.reset({
      title: image.title,
      category: image.category,
      imageUrl: image.imageUrl,
      altText: image.altText,
      isActive: image.isActive,
      sortOrder: image.sortOrder,
    });
    setIsAddDialogOpen(true);
  };

  const handleToggleActive = (image: PortfolioImage) => {
    const newStatus = image.isActive === 'true' ? 'false' : 'true';
    updateImageMutation.mutate({ 
      id: image.id, 
      data: { isActive: newStatus }
    });
  };

  const handleAddNew = () => {
    setEditingImage(null);
    form.reset();
    setIsAddDialogOpen(true);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-muted-foreground">Loading portfolio images...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-destructive">Failed to load portfolio images</p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <ImageIcon className="w-5 h-5" />
            <span>Portfolio Management</span>
          </CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleAddNew} data-testid="button-add-portfolio-image">
                <Plus className="w-4 h-4 mr-2" />
                Add Image
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingImage ? 'Edit Portfolio Image' : 'Add New Portfolio Image'}
                </DialogTitle>
                <DialogDescription>
                  {editingImage
                    ? 'Update the details for this portfolio image. Title, category, URL, and alt text help describe and organize your work.'
                    : 'Fill in the details for the new portfolio image. Title, category, URL, and alt text help describe and organize your work.'}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Image title"
                              data-testid="input-portfolio-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-portfolio-category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="maternity">Maternity</SelectItem>
                              <SelectItem value="newborn">Newborn</SelectItem>
                              <SelectItem value="mother-baby">Mother & Baby</SelectItem>
                              <SelectItem value="family">Family</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image URL</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="https://example.com/image.jpg or /attached_assets/image.jpg"
                            data-testid="input-portfolio-url"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Local File Upload */}
                  <div className="space-y-2">
                    <FormLabel>Upload from your device</FormLabel>
                    <div className="flex items-center gap-3">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.currentTarget.files?.[0];
                          if (!file) return;
                          setUploading(true);
                          try {
                            const reader = new FileReader();
                            const dataUrl: string = await new Promise((resolve, reject) => {
                              reader.onload = () => resolve(reader.result as string);
                              reader.onerror = () => reject(reader.error);
                              reader.readAsDataURL(file);
                            });
                            const response = await fetch('/api/portfolio/upload', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${adminToken}`,
                              },
                              body: JSON.stringify({ dataUrl, filename: file.name }),
                            });
                            const result = await response.json();
                            if (!response.ok || !result?.success) {
                              throw new Error(result?.message || 'Upload failed');
                            }
                            // Set the image URL returned by the server
                            form.setValue('imageUrl', result.url, { shouldValidate: true });
                            toast({ title: 'Uploaded', description: 'Image uploaded successfully.' });
                          } catch (err) {
                            console.error(err);
                            toast({ title: 'Upload failed', description: err instanceof Error ? err.message : 'Could not upload image', variant: 'destructive' });
                          } finally {
                            setUploading(false);
                            // Reset file input value to allow re-selecting same file if needed
                            e.currentTarget.value = '';
                          }
                        }}
                        disabled={uploading}
                      />
                      {uploading && <span className="text-sm text-muted-foreground">Uploading…</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">Accepted: images (png, jpg, webp, gif). The file will be saved locally and served under <code>/uploads/portfolio/...</code>.</p>
                  </div>

                  <FormField
                    control={form.control}
                    name="altText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alt Text</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            placeholder="Descriptive text for screen readers"
                            data-testid="input-portfolio-alt"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="sortOrder"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sort Order</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number"
                              placeholder="1"
                              data-testid="input-portfolio-sort"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-portfolio-status">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="true">Active</SelectItem>
                              <SelectItem value="false">Inactive</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsAddDialogOpen(false)}
                      data-testid="button-cancel-portfolio"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createImageMutation.isPending || updateImageMutation.isPending}
                      data-testid="button-save-portfolio"
                    >
                      {createImageMutation.isPending || updateImageMutation.isPending
                        ? 'Saving...'
                        : editingImage
                        ? 'Update Image'
                        : 'Add Image'}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {images && images.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map((image) => (
                <Card key={image.id} className="overflow-hidden">
                  <div className="aspect-video relative bg-muted">
                    {image.imageUrl ? (
                      <img
                        src={image.imageUrl}
                        alt={image.altText}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ImageIcon className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 space-x-1">
                      <Badge variant={image.isActive === 'true' ? 'default' : 'secondary'}>
                        {image.isActive === 'true' ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium text-sm truncate" data-testid={`text-portfolio-title-${image.id}`}>
                            {image.title}
                          </h3>
                          <p className="text-xs text-muted-foreground capitalize">
                            {image.category}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          #{image.sortOrder}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <div className="flex space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleEdit(image)}
                            data-testid={`button-edit-portfolio-${image.id}`}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleToggleActive(image)}
                            data-testid={`button-toggle-portfolio-${image.id}`}
                          >
                            {image.isActive === 'true' ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => deleteImageMutation.mutate(image.id)}
                            disabled={deleteImageMutation.isPending}
                            data-testid={`button-delete-portfolio-${image.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center p-8">
              <ImageIcon className="mx-auto w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No portfolio images</h3>
              <p className="text-muted-foreground mb-4">
                Get started by adding your first portfolio image.
              </p>
              <Button onClick={handleAddNew}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Image
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}