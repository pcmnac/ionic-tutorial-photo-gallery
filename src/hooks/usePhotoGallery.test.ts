import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const platform = vi.hoisted(() => ({ hybrid: false }));
const plugins = vi.hoisted(() => ({
  getPhoto: vi.fn(),
  readFile: vi.fn(),
  writeFile: vi.fn(),
  prefGet: vi.fn(),
  prefSet: vi.fn(),
}));

vi.mock('@ionic/react', () => ({ isPlatform: () => platform.hybrid }));
vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: plugins.getPhoto },
  CameraResultType: { Uri: 'uri' },
  CameraSource: { Camera: 'CAMERA' },
}));
vi.mock('@capacitor/filesystem', () => ({
  Filesystem: { readFile: plugins.readFile, writeFile: plugins.writeFile },
  Directory: { Data: 'DATA' },
}));
vi.mock('@capacitor/preferences', () => ({
  Preferences: { get: plugins.prefGet, set: plugins.prefSet },
}));
vi.mock('@capacitor/core', () => ({
  Capacitor: { convertFileSrc: (uri: string) => `https://webview.test/${uri}` },
}));

import { PHOTO_STORAGE, usePhotoGallery } from './usePhotoGallery';

describe('usePhotoGallery', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    platform.hybrid = false;
    plugins.prefGet.mockResolvedValue({ value: null });
    plugins.prefSet.mockResolvedValue(undefined);
  });

  it('starts empty when nothing was saved', async () => {
    const { result } = renderHook(() => usePhotoGallery());
    await waitFor(() =>
      expect(plugins.prefGet).toHaveBeenCalledWith({ key: PHOTO_STORAGE }),
    );
    expect(result.current.photos).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('on the web, reloads saved photos from the filesystem as data URLs', async () => {
    plugins.prefGet.mockResolvedValue({
      value: JSON.stringify([{ filepath: '1.jpeg' }]),
    });
    plugins.readFile.mockResolvedValue({ data: 'QUJD' });
    const { result } = renderHook(() => usePhotoGallery());
    await waitFor(() => expect(result.current.photos).toHaveLength(1));
    expect(plugins.readFile).toHaveBeenCalledWith({
      path: '1.jpeg',
      directory: 'DATA',
    });
    expect(result.current.photos[0].webviewPath).toBe(
      'data:image/jpeg;base64,QUJD',
    );
  });

  it('on a device, keeps the saved list as is without reading files', async () => {
    platform.hybrid = true;
    plugins.prefGet.mockResolvedValue({
      value: JSON.stringify([{ filepath: 'file:///a.jpeg', webviewPath: 'x' }]),
    });
    const { result } = renderHook(() => usePhotoGallery());
    await waitFor(() => expect(result.current.photos).toHaveLength(1));
    expect(plugins.readFile).not.toHaveBeenCalled();
  });

  it('takes a photo on a device: copies the file, converts the URI and persists the list', async () => {
    platform.hybrid = true;
    plugins.getPhoto.mockResolvedValue({ path: 'file:///tmp/cam.jpeg' });
    plugins.readFile.mockResolvedValue({ data: 'QUJD' });
    plugins.writeFile.mockResolvedValue({ uri: 'file:///data/1.jpeg' });
    const { result } = renderHook(() => usePhotoGallery());
    await waitFor(() => expect(plugins.prefGet).toHaveBeenCalled());

    await act(() => result.current.takePhoto());

    expect(plugins.getPhoto).toHaveBeenCalledWith({
      resultType: 'uri',
      source: 'CAMERA',
      quality: 100,
    });
    expect(plugins.writeFile).toHaveBeenCalledWith(
      expect.objectContaining({ data: 'QUJD', directory: 'DATA' }),
    );
    expect(result.current.photos[0]).toEqual({
      filepath: 'file:///data/1.jpeg',
      webviewPath: 'https://webview.test/file:///data/1.jpeg',
    });
    expect(JSON.parse(plugins.prefSet.mock.calls[0][0].value)).toEqual(
      result.current.photos,
    );
  });

  it('takes a photo on the web using the web path and puts the newest first', async () => {
    plugins.prefGet.mockResolvedValue({
      value: JSON.stringify([{ filepath: 'old.jpeg' }]),
    });
    plugins.readFile.mockResolvedValue({ data: 'QUJD' });
    plugins.getPhoto.mockResolvedValue({ webPath: 'blob:photo' });
    plugins.writeFile.mockResolvedValue({ uri: 'ignored' });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        blob: async () => new Blob(['abc'], { type: 'image/jpeg' }),
      }),
    );
    const { result } = renderHook(() => usePhotoGallery());
    await waitFor(() => expect(result.current.photos).toHaveLength(1));

    await act(() => result.current.takePhoto());

    expect(result.current.photos).toHaveLength(2);
    expect(result.current.photos[0].webviewPath).toBe('blob:photo');
    expect(result.current.photos[0].filepath).toMatch(/^\d+\.jpeg$/);
    expect(result.current.photos[1].filepath).toBe('old.jpeg');
    expect(plugins.writeFile.mock.calls[0][0].data).toMatch(
      /^data:image\/jpeg;base64,/,
    );
    vi.unstubAllGlobals();
  });

  it('reports a failure but ignores the user cancelling the camera', async () => {
    const { result } = renderHook(() => usePhotoGallery());
    await waitFor(() => expect(plugins.prefGet).toHaveBeenCalled());

    plugins.getPhoto.mockRejectedValueOnce(
      new Error('User cancelled photos app'),
    );
    await act(() => result.current.takePhoto());
    expect(result.current.error).toBeNull();

    plugins.getPhoto.mockRejectedValueOnce(
      new Error('Camera permission denied'),
    );
    await act(() => result.current.takePhoto());
    expect(result.current.error).toBe('Camera permission denied');
    expect(result.current.photos).toEqual([]);
  });
});
