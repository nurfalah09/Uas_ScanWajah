import AsyncStorage from '@react-native-async-storage/async-storage';

export type ScanResult = {
  id: string;
  date: string;
  skinType: string;
  photoUri: string;
  recommendations: string[];
  avoidItems: string[];
};

const SCAN_STORAGE_KEY = 'scan_results';

/**
 * Simpan hasil scan ke AsyncStorage
 */
export const saveScanResult = async (
  scanData: Omit<ScanResult, 'id' | 'date'>
): Promise<ScanResult | null> => {
  try {
    const existingData = await AsyncStorage.getItem(SCAN_STORAGE_KEY);
    const scanResults: ScanResult[] = existingData ? JSON.parse(existingData) : [];

    const newScan: ScanResult = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('id-ID'),
      ...scanData,
    };

    scanResults.push(newScan);
    await AsyncStorage.setItem(SCAN_STORAGE_KEY, JSON.stringify(scanResults));
    return newScan;
  } catch (error) {
    console.error('Error saving scan result:', error);
    return null;
  }
};

/**
 * Ambil semua hasil scan dari AsyncStorage
 */
export const getScanResults = async (): Promise<ScanResult[]> => {
  try {
    const data = await AsyncStorage.getItem(SCAN_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting scan results:', error);
    return [];
  }
};

/**
 * Hapus satu hasil scan
 */
export const deleteScanResult = async (id: string): Promise<boolean> => {
  try {
    const existingData = await AsyncStorage.getItem(SCAN_STORAGE_KEY);
    if (!existingData) return false;

    const scanResults: ScanResult[] = JSON.parse(existingData);
    const filtered = scanResults.filter((scan) => scan.id !== id);
    await AsyncStorage.setItem(SCAN_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting scan result:', error);
    return false;
  }
};

/**
 * Hapus semua hasil scan
 */
export const clearAllScanResults = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(SCAN_STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing scan results:', error);
    return false;
  }
};
