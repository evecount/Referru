
'use client';

import { useState, type ReactElement, type ChangeEvent, type FormEvent, useCallback, useRef } from 'react';
import { UploadCloud, Link as LinkIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PdfLoaderProps {
  onPdfLoad: (source: File | string) => void;
  isLoading: boolean;
}

export function PdfLoader({ onPdfLoad, isLoading }: PdfLoaderProps): ReactElement {
  const [url, setUrl] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState('upload');
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      onPdfLoad(selectedFile);
    }
  };

  const handleUrlSubmit = (e: FormEvent): void => {
    e.preventDefault();
    if (url) {
      onPdfLoad(url);
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const droppedFile = e.dataTransfer.files[0];
        setFile(droppedFile);
        onPdfLoad(droppedFile);
    }
  }, [onPdfLoad]);


  const isUploading = isLoading && !!file;
  const isLoadingFromUrl = isLoading && !file && activeTab === 'url';

  return (
    <Tabs defaultValue="upload" className="w-full max-w-lg" onValueChange={setActiveTab}>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="upload">
          <UploadCloud className="mr-2 h-4 w-4" />
          Upload File
        </TabsTrigger>
        <TabsTrigger value="url">
          <LinkIcon className="mr-2 h-4 w-4" />
          From URL
        </TabsTrigger>
      </TabsList>
      <TabsContent value="upload">
        <Card onDragEnter={handleDrag}>
          <CardHeader>
            <CardTitle className="font-headline">Upload Textbook</CardTitle>
            <CardDescription>Select a PDF file from your computer.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative flex items-center justify-center w-full">
              <label 
                htmlFor="file-upload" 
                className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-secondary transition-colors ${dragActive ? "border-primary bg-secondary" : ""}`}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {isUploading ? (
                     <Loader2 className="w-10 h-10 mb-3 text-primary animate-spin" />
                  ) : (
                    <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                  )}
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground truncate max-w-full px-2">{file ? file.name : 'PDF file (max 50MB)'}</p>
                </div>
                <Input ref={inputRef} id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept=".pdf" disabled={isLoading} />
              </label>
            </div>
             { dragActive && <div className="absolute w-full h-full top-0 left-0" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div> }
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="url">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Load from URL</CardTitle>
            <CardDescription>Enter a public URL to a PDF file.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUrlSubmit} className="space-y-4">
              <Input
                type="url"
                placeholder="https://example.com/textbook.pdf"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isLoading}
              />
              <Button type="submit" className="w-full" disabled={isLoading || !url}>
                {isLoadingFromUrl ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LinkIcon className="mr-2 h-4 w-4"/>}
                Load PDF from URL
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

    