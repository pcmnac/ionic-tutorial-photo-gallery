import { useState, useEffect } from 'react';
import { isPlatform } from '@ionic/react';

import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo,
} from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

export interface UserPhoto {
  filepath: string;
  webviewPath?: string;
}

export const PHOTO_STORAGE = 'photos';

export async function base64FromPath(path: string): Promise<string> {
  const response = await fetch(path);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(reader.error ?? new Error('could not read the photo'));
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('method did not return a string'));
      }
    };
    reader.readAsDataURL(blob);
  });
}

async function savePicture(photo: Photo, fileName: string): Promise<UserPhoto> {
  let base64Data: string;
  // "hybrid" will detect Cordova or Capacitor;
  if (isPlatform('hybrid')) {
    if (!photo.path) throw new Error('the camera returned no file path');
    const file = await Filesystem.readFile({ path: photo.path });
    base64Data = file.data as string;
  } else {
    if (!photo.webPath) throw new Error('the camera returned no web path');
    base64Data = await base64FromPath(photo.webPath);
  }
  const savedFile = await Filesystem.writeFile({
    path: fileName,
    data: base64Data,
    directory: Directory.Data,
  });

  if (isPlatform('hybrid')) {
    // Display the new image by rewriting the 'file://' path to HTTP
    // Details: https://ionicframework.com/docs/building/webview#file-protocol
    return {
      filepath: savedFile.uri,
      webviewPath: Capacitor.convertFileSrc(savedFile.uri),
    };
  }
  // Use webPath to display the new image instead of base64 since it's
  // already loaded into memory
  return {
    filepath: fileName,
    webviewPath: photo.webPath,
  };
}

export function usePhotoGallery() {
  const [photos, setPhotos] = useState<UserPhoto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const { value } = await Preferences.get({ key: PHOTO_STORAGE });
        const photosInPreferences = (
          value ? JSON.parse(value) : []
        ) as UserPhoto[];

        // If running on the web...
        if (!isPlatform('hybrid')) {
          for (const photo of photosInPreferences) {
            const file = await Filesystem.readFile({
              path: photo.filepath,
              directory: Directory.Data,
            });
            // Web platform only: Load the photo as base64 data
            photo.webviewPath = `data:image/jpeg;base64,${file.data}`;
          }
        }
        setPhotos(photosInPreferences);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not load the saved photos.',
        );
      }
    };
    void loadSaved();
  }, []);

  const takePhoto = async () => {
    setError(null);
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
        quality: 100,
      });

      const fileName = new Date().getTime() + '.jpeg';
      const savedFileImage = await savePicture(photo, fileName);
      const newPhotos = [savedFileImage, ...photos];
      setPhotos(newPhotos);
      await Preferences.set({
        key: PHOTO_STORAGE,
        value: JSON.stringify(newPhotos),
      });
    } catch (err) {
      // The user closing the camera is not an error worth showing.
      const message = err instanceof Error ? err.message : '';
      if (!/cancel/i.test(message))
        setError(message || 'Could not take the photo.');
    }
  };

  return {
    takePhoto,
    photos,
    error,
  };
}
