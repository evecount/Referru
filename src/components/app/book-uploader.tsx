
'use client';

import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import type { User } from 'firebase/auth';
import { useFirestore } from '@/firebase';
import { getStorage } from 'firebase/storage';
import { app } from '@/lib/firebase'; // Temporary for storage until full migration

const storage = getStorage(app);

interface BookUploaderProps {
    user: User;
    onUploadSuccess: () => void;
}

export function BookUploader({ user, onUploadSuccess }: BookUploaderProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const { toast } = useToast();
    const firestore = useFirestore();

    const onDrop = async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            toast({ variant: 'destructive', title: 'Invalid File Type', description: 'Please upload a PDF file.' });
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);

        try {
            const storagePath = `users/${user.uid}/books/${Date.now()}_${file.name}`;
            const storageRef = ref(storage, storagePath);
            const uploadTask = uploadBytesResumable(storageRef, file);

            uploadTask.on(
                'state_changed',
                (snapshot) => {
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setUploadProgress(progress);
                },
                (error) => {
                    console.error("Upload failed:", error);
                    toast({ variant: 'destructive', title: 'Upload Failed', description: "File upload failed. Please try again." });
                    setIsUploading(false);
                },
                async () => {
                    try {
                        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                        const title = file.name.replace(/\.pdf$/i, '').replace(/_/g, ' ');

                        const booksCollection = collection(firestore, 'users', user.uid, 'books');
                        await addDoc(booksCollection, {
                            title,
                            storagePath,
                            downloadUrl,
                            userId: user.uid,
                            createdAt: Date.now(),
                        });

                        toast({ title: 'Upload Complete', description: `"${title}" has been added to your library.` });
                        onUploadSuccess();
                    } catch (error: any) {
                         toast({ variant: 'destructive', title: 'Upload Failed', description: "Could not save book record." });
                    } finally {
                        setIsUploading(false);
                    }
                }
            );

        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
            setIsUploading(false);
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: false,
        disabled: isUploading,
    });

    return (
        <div 
            {...getRootProps()} 
            className={`w-full border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}
                ${isUploading ? 'cursor-not-allowed' : ''}`}
        >
            <input {...getInputProps()} />
            {isUploading ? (
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-muted-foreground">Uploading your textbook...</p>
                    <Progress value={uploadProgress} className="w-full max-w-sm" />
                </div>
            ) : (
                <div className="flex flex-col items-center gap-2">
                    <UploadCloud className="h-8 w-8 text-muted-foreground" />
                    <p className="text-muted-foreground">
                        {isDragActive ? "Drop the file here..." : "Drag 'n' drop a PDF here, or click to select a file"}
                    </p>
                    <Button variant="outline" size="sm" className="mt-2">Browse Files</Button>
                </div>
            )}
        </div>
    );
}

    