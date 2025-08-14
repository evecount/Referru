
import { storage } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import type { UploadTask } from 'firebase/storage';

/**
 * Uploads a file to Firebase Storage and provides progress updates.
 * @param userId - The ID of the user uploading the file.
 * @param file - The file to upload.
 * @param onProgress - A callback function to report upload progress.
 * @returns A promise that resolves with the public download URL of the uploaded file.
 */
export function uploadBook(
    userId: string,
    file: File,
    onProgress: (progress: number) => void
): Promise<{ downloadUrl: string, storagePath: string }> {

    return new Promise((resolve, reject) => {
        const storagePath = `users/${userId}/books/${Date.now()}_${file.name}`;
        const storageRef = ref(storage, storagePath);
        const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                onProgress(progress);
            },
            (error) => {
                console.error("Upload failed:", error);
                reject(new Error("File upload failed. Please try again."));
            },
            async () => {
                try {
                    const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                    resolve({ downloadUrl, storagePath });
                } catch (error) {
                     console.error("Failed to get download URL:", error);
                     reject(new Error("Could not get the file URL after upload."));
                }
            }
        );
    });
}
