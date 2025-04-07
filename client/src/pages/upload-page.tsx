import { useState } from "react";
import { useLocation } from "wouter";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Upload, AlertCircle, ArrowLeft, Loader2 } from "lucide-react";

// Define categories
const categories = [
  "Figurines",
  "Home Decor",
  "Gadgets",
  "Miniatures",
  "Art",
  "Functional",
  "Toys",
  "Educational",
  "Other",
];

// Define file formats
const fileFormats = [
  "STL",
  "OBJ",
  "3MF",
  "STEP",
  "GCODE",
  "Other",
];

// Upload form schema
const uploadSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  category: z.string({
    required_error: "Please select a category",
  }),
  fileFormat: z.string({
    required_error: "Please select a file format",
  }),
  tags: z.string().optional(),
  // In a real app, we'd handle file uploads differently
  previewImageUrl: z.string().optional(),
  modelFileUrl: z.string().optional(),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

export default function UploadPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [modelFile, setModelFile] = useState<File | null>(null);
  
  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      category: "",
      fileFormat: "",
      tags: "",
      previewImageUrl: "",
      modelFileUrl: "",
    },
  });
  
  const handlePreviewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, we'd upload this to a server and get back a URL
      // For now, we'll just create a local URL for preview
      const imageUrl = URL.createObjectURL(file);
      setPreviewImage(imageUrl);
      form.setValue("previewImageUrl", "https://example.com/images/placeholder.jpg");
    }
  };
  
  const handleModelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setModelFile(file);
      // In a real app, this would be a server URL after upload
      form.setValue("modelFileUrl", "https://example.com/models/placeholder.stl");
    }
  };
  
  const onSubmit = async (data: UploadFormValues) => {
    if (!user) {
      toast({
        title: "Not authenticated",
        description: "You must be logged in to upload models",
        variant: "destructive",
      });
      return;
    }
    
    if (!modelFile) {
      toast({
        title: "Missing model file",
        description: "Please upload your 3D model file",
        variant: "destructive",
      });
      return;
    }
    
    // Convert price from dollars to cents
    const priceInCents = Math.round(data.price * 100);
    
    // Process tags (comma separated string to array)
    const tagsArray = data.tags ? data.tags.split(",").map(tag => tag.trim()) : [];
    
    try {
      setIsUploading(true);
      
      // In a real app, we'd upload the files and get back URLs
      // Then we'd send those URLs along with the rest of the form data
      
      const modelData = {
        userId: user.id,
        title: data.title,
        description: data.description,
        price: priceInCents,
        category: data.category,
        fileFormat: data.fileFormat,
        tags: tagsArray,
        previewImageUrl: data.previewImageUrl || null,
        modelFileUrl: data.modelFileUrl || null,
      };
      
      const response = await apiRequest("POST", "/api/models", modelData);
      const newModel = await response.json();
      
      toast({
        title: "Upload successful",
        description: "Your 3D model has been uploaded",
      });
      
      // Navigate to the model page
      navigate(`/models/${newModel.id}`);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload model",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-gray-50 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Button 
            variant="ghost" 
            onClick={() => window.history.back()}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload a New 3D Model</h1>
              <p className="text-gray-600">Share your creations with the 3D Model Hub community</p>
            </div>
            
            <Card>
              <CardContent className="p-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {/* Basic information */}
                    <div className="space-y-4">
                      <h2 className="text-xl font-bold text-gray-900">Basic Information</h2>
                      
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title *</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter model title" {...field} />
                            </FormControl>
                            <FormDescription>
                              Give your model a descriptive title
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description *</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe your model, its features, and any special printing instructions" 
                                className="min-h-32"
                                {...field} 
                              />
                            </FormControl>
                            <FormDescription>
                              Include details that will help others print your model successfully
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category *</FormLabel>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {categories.map(category => (
                                    <SelectItem key={category} value={category}>
                                      {category}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price ($) *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  min="0" 
                                  step="0.01" 
                                  placeholder="0.00" 
                                  {...field} 
                                />
                              </FormControl>
                              <FormDescription>
                                Set to 0 for a free model
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="tags"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tags</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="e.g. fantasy, miniature, tabletop (comma separated)" 
                                {...field} 
                              />
                            </FormControl>
                            <FormDescription>
                              Add keywords to help others find your model
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    {/* Files section */}
                    <div className="space-y-4">
                      <h2 className="text-xl font-bold text-gray-900">Files</h2>
                      
                      <FormField
                        control={form.control}
                        name="fileFormat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>File Format *</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select file format" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {fileFormats.map(format => (
                                  <SelectItem key={format} value={format}>
                                    {format}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Preview Image Upload */}
                        <div>
                          <FormLabel>Preview Image *</FormLabel>
                          <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
                            <div className="text-center">
                              {previewImage ? (
                                <div className="mb-4">
                                  <img 
                                    src={previewImage} 
                                    alt="Preview" 
                                    className="mx-auto h-32 w-32 object-cover rounded-lg"
                                  />
                                </div>
                              ) : (
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                                  <Upload className="h-6 w-6 text-gray-600" />
                                </div>
                              )}
                              <div className="mt-4 flex text-sm leading-6 text-gray-600">
                                <label
                                  htmlFor="preview-image-upload"
                                  className="relative cursor-pointer rounded-md bg-white font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-primary"
                                >
                                  <span>{previewImage ? "Change image" : "Upload image"}</span>
                                  <input
                                    id="preview-image-upload"
                                    name="preview-image-upload"
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={handlePreviewImageChange}
                                  />
                                </label>
                              </div>
                              <p className="text-xs leading-5 text-gray-600">
                                PNG, JPG, GIF up to 5MB
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Model File Upload */}
                        <div>
                          <FormLabel>Model File *</FormLabel>
                          <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
                            <div className="text-center">
                              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                                <Upload className="h-6 w-6 text-gray-600" />
                              </div>
                              <div className="mt-4 flex text-sm leading-6 text-gray-600">
                                <label
                                  htmlFor="model-file-upload"
                                  className="relative cursor-pointer rounded-md bg-white font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-primary"
                                >
                                  <span>{modelFile ? "Change file" : "Upload model"}</span>
                                  <input
                                    id="model-file-upload"
                                    name="model-file-upload"
                                    type="file"
                                    accept=".stl,.obj,.3mf,.step,.gcode"
                                    className="sr-only"
                                    onChange={handleModelFileChange}
                                  />
                                </label>
                              </div>
                              <p className="text-xs leading-5 text-gray-600">
                                STL, OBJ, 3MF, STEP, GCODE up to 50MB
                              </p>
                              {modelFile && (
                                <p className="mt-2 text-sm text-gray-900">
                                  {modelFile.name} ({(modelFile.size / 1024 / 1024).toFixed(2)} MB)
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Terms and conditions */}
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Important</AlertTitle>
                      <AlertDescription>
                        By uploading this model, you confirm that you own the rights to distribute it and agree to our <a href="/terms" className="text-primary hover:underline">Terms of Service</a>.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="flex justify-end">
                      <Button 
                        type="submit" 
                        disabled={isUploading}
                        className="min-w-32"
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Model
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
