import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

export type ShareTarget = 'whatsapp' | 'x' | 'insta' | 'system';

export async function saveScreenshotToLibrary(uri: string): Promise<boolean> {
  try {
    const permission = await MediaLibrary.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow photo access to save screenshots.');
      return false;
    }
    await MediaLibrary.saveToLibraryAsync(uri);
    return true;
  } catch (error) {
    Alert.alert('Save failed', 'Could not save screenshot.');
    return false;
  }
}

export async function shareScreenshot(
  uri: string,
  _target: ShareTarget = 'system'
): Promise<boolean> {
  try {
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      Alert.alert('Sharing unavailable', 'Sharing is not supported on this device.');
      return false;
    }

    await Sharing.shareAsync(uri, {
      dialogTitle: 'Share your ASCII Arcade finish',
      UTI: 'public.image',
      mimeType: 'image/jpeg',
    });
    return true;
  } catch (error) {
    Alert.alert('Share failed', 'Could not open share options.');
    return false;
  }
}
