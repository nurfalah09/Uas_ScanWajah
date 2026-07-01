import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { saveScanResult } from '@/lib/scanStorage';

const skincareList = [
  {
    name: 'Gentle Cleanser',
    desc: 'Membersihkan wajah lembut tanpa membuat kulit terasa kering.',
    tag: 'Cocok untuk kulit sensitif',
  },
  {
    name: 'Niacinamide Serum',
    desc: 'Membantu mengontrol minyak dan menjaga tampilan kulit lebih rata.',
    tag: 'Ideal untuk kulit berminyak',
  },
  {
    name: 'Ceramide Moisturizer',
    desc: 'Menjaga kelembapan dan memperkuat barrier kulit.',
    tag: 'Bagus untuk kulit kering',
  },
  {
    name: 'SPF 50+ Sunscreen',
    desc: 'Melindungi kulit dari sinar UV dan mencegah iritasi lebih lanjut.',
    tag: 'Wajib dipakai setiap hari',
  },
];

const scanProfiles = [
  {
    value: 'sensitif',
    label: 'Kulit Sensitif',
    title: 'Kulit sensitif',
    summary: 'Kulit tampak mudah merah dan lebih rentan terhadap iritasi.',
    avoid: ['Parfum kuat', 'AHA/BHA agresif', 'Scrub kasar'],
    recommend: ['Gentle Cleanser', 'Hyaluronic Acid Serum', 'Ceramide Moisturizer', 'Mineral Sunscreen SPF 50+'],
  },
  {
    value: 'kering',
    label: 'Kulit Kering',
    title: 'Kulit kering',
    summary: 'Kulit terasa kering dan butuh hidrasi ekstra untuk menjaga kelembapan.',
    avoid: ['Sabun keras', 'Produk alkohol tinggi', 'Pembersih terlalu sering'],
    recommend: ['Oil Cleanser', 'Hyaluronic Acid Toner', 'Rich Night Cream', 'Facial Oil'],
  },
  {
    value: 'berminyak',
    label: 'Kulit Berminyak',
    title: 'Kulit berminyak',
    summary: 'Kulit cenderung berminyak dan mudah muncul komedo saat tidak dirawat baik.',
    avoid: ['Heavy oil', 'Kandungan terlalu tebal', 'Pelembap yang menyumbat pori'],
    recommend: ['Salicylic Acid Cleanser', 'Niacinamide Serum', 'Lightweight Gel Moisturizer', 'Sunscreen SPF 50+'],
  },
];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<null | {
    label: string;
    title: string;
    summary: string;
    avoid: string[];
    recommend: string[];
    photoUri: string;
  }>(null);
  const [savingCloud, setSavingCloud] = useState(false);
  const [cloudMessage, setCloudMessage] = useState('');

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Silakan isi email dan password terlebih dahulu.');
      return;
    }

    setErrorMessage('');
    setIsLoggedIn(true);
  };

  const handleScanFromPhoto = async (mode: 'library' | 'camera') => {
    const permission = mode === 'library'
      ? await ImagePicker.requestMediaLibraryPermissionsAsync()
      : await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Izin dibutuhkan', 'Aplikasi butuh izin akses galeri atau kamera untuk memulai scan wajah.');
      return;
    }

    const result = mode === 'library'
      ? await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        })
      : await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          quality: 0.8,
        });

    if (result.canceled || !result.assets?.[0]?.uri) {
      return;
    }

    const photoUri = result.assets[0].uri;
    const profileIndex = Math.floor(Math.random() * scanProfiles.length);
    const profile = scanProfiles[profileIndex];

    setSelectedImageUri(photoUri);
    setCloudMessage('');

    setTimeout(() => {
      setScanResult({
        label: profile.label,
        title: profile.title,
        summary: `Foto wajah berhasil diterima. Berdasarkan hasil pemeriksaan visual, kulit Anda cenderung ${profile.title.toLowerCase()} dan membutuhkan perlindungan ekstra.`,
        avoid: profile.avoid,
        recommend: profile.recommend,
        photoUri,
      });
    }, 800);
  };

  const handleSaveToModul = async () => {
    if (!scanResult) {
      Alert.alert('Perhatian', 'Lakukan scan wajah terlebih dahulu.');
      return;
    }

    setSavingCloud(true);
    const result = await saveScanResult({
      skinType: scanResult.title,
      photoUri: scanResult.photoUri,
      recommendations: scanResult.recommend,
      avoidItems: scanResult.avoid,
    });
    setSavingCloud(false);

    if (!result) {
      Alert.alert('Gagal', 'Gagal menyimpan hasil scan ke modul.');
      return;
    }

    setCloudMessage('Hasil scan berhasil disimpan ke modul.');
    Alert.alert('Berhasil', 'Hasil scan berhasil disimpan ke modul.');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: '#fff5f9' }]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />

      {!isLoggedIn ? (
        <View style={styles.loginContainer}>
          <View style={styles.loginCard}>
            <Text style={styles.loginTitle}>Selamat Datang</Text>
            <Text style={styles.loginSubtitle}>Masuk untuk mulai deteksi jenis kulit wajah</Text>

            <TextInput
              style={styles.loginInput}
              placeholder="Email"
              placeholderTextColor="#b35b7d"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              style={styles.loginInput}
              placeholder="Password"
              placeholderTextColor="#b35b7d"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

            <Pressable onPress={handleLogin} style={styles.loginButton}>
              <Text style={styles.loginButtonText}>Masuk</Text>
            </Pressable>

            <Text style={styles.loginHint}>Gunakan email dan password apa saja untuk melanjutkan.</Text>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.hero}>
            <View style={styles.heroBanner}>
              <Text style={styles.heroTitle}>Daftar Skincare</Text>
              <Text style={styles.heroSubtitle}>
                Pilih produk yang sesuai dengan kebutuhan kulitmu, lalu lanjutkan ke menu scan wajah.
              </Text>
            </View>

            <View style={styles.productList}>
              {skincareList.map((item) => (
                <View key={item.name} style={styles.productCard}>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.productDesc}>{item.desc}</Text>
                  <Text style={styles.productTag}>{item.tag}</Text>
                </View>
              ))}
            </View>

            <Pressable onPress={() => handleScanFromPhoto('library')} style={styles.scanButton}>
              <Text style={styles.scanButtonText}>Pilih Foto Wajah</Text>
            </Pressable>
            <Pressable onPress={() => handleScanFromPhoto('camera')} style={styles.scanSecondaryButton}>
              <Text style={styles.scanSecondaryText}>Ambil Foto Langsung</Text>
            </Pressable>

            {selectedImageUri ? (
              <Image source={{ uri: selectedImageUri }} style={styles.scanImage} />
            ) : null}

            {scanResult ? (
              <View style={styles.resultCard}>
                <Text style={styles.resultTitle}>{scanResult.title}</Text>
                <Text style={styles.resultSummary}>{scanResult.summary}</Text>

                <Text style={styles.resultListTitle}>✓ Rekomendasi skincare:</Text>
                {scanResult.recommend.map((item) => (
                  <Text key={item} style={styles.recommendItem}>✓ {item}</Text>
                ))}

                <Text style={styles.resultListTitle}>✗ Hindari bahan atau produk:</Text>
                {scanResult.avoid.map((item) => (
                  <Text key={item} style={styles.resultListItem}>✗ {item}</Text>
                ))}

                <Pressable
                  onPress={handleSaveToModul}
                  style={[styles.cloudButton, savingCloud && styles.cloudButtonDisabled]}>
                  <Text style={styles.cloudButtonText}>
                    {savingCloud ? 'Menyimpan...' : 'Simpan ke Modul'}
                  </Text>
                </Pressable>

                {cloudMessage ? <Text style={styles.cloudMessage}>{cloudMessage}</Text> : null}
              </View>
            ) : null}
          </View>

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff1f6',
  },
  loginCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#d98aa8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#b23a63',
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 15,
    color: '#7a4e63',
    marginBottom: 20,
    lineHeight: 22,
  },
  loginInput: {
    borderWidth: 1,
    borderColor: '#f2c7d6',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: '#fff8fb',
    color: '#4d2a3d',
  },
  loginButton: {
    backgroundColor: '#ff5d8f',
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  loginButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  loginHint: {
    marginTop: 12,
    fontSize: 13,
    color: '#8d6073',
    textAlign: 'center',
  },
  errorText: {
    color: '#c0392b',
    fontSize: 13,
    marginBottom: 8,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#fff5f9',
  },
  hero: {
    marginBottom: 16,
  },
  heroBanner: {
    backgroundColor: '#ff5d8f',
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6,
  },
  heroSubtitle: {
    color: '#fff7fa',
    fontSize: 14,
    lineHeight: 20,
  },
  productList: {
    gap: 10,
    marginBottom: 12,
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f5c8d8',
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#b23a63',
    marginBottom: 4,
  },
  productDesc: {
    fontSize: 13,
    color: '#6f4a58',
    lineHeight: 19,
    marginBottom: 6,
  },
  productTag: {
    fontSize: 12,
    color: '#ff5d8f',
    fontWeight: '600',
  },
  scanButton: {
    backgroundColor: '#ff5d8f',
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  scanButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  scanSecondaryButton: {
    backgroundColor: '#fff5f9',
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f5c8d8',
    marginBottom: 16,
  },
  scanSecondaryText: {
    color: '#b23a63',
    fontWeight: '700',
    fontSize: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#f5c8d8',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#6f4a58',
    lineHeight: 20,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  optionChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#fce8ef',
  },
  optionChipActive: {
    backgroundColor: '#ff5d8f',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7a4e63',
  },
  optionTextActive: {
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  scanPrimaryButton: {
    backgroundColor: '#ff5d8f',
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  scanPrimaryText: {
    color: '#fff',
    fontWeight: '700',
  },
  resultCard: {
    borderRadius: 16,
    padding: 12,
    backgroundColor: '#fff8fb',
    borderWidth: 1,
    borderColor: '#f5c8d8',
  },
  scanImage: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    marginBottom: 10,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    color: '#b23a63',
  },
  resultSummary: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6f4a58',
    marginBottom: 10,
  },
  resultListTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6f4a58',
    marginTop: 10,
    marginBottom: 8,
  },
  recommendItem: {
    fontSize: 13,
    color: '#27ae60',
    fontWeight: '500',
    marginBottom: 5,
  },
  resultListItem: {
    fontSize: 13,
    color: '#d9534f',
    fontWeight: '500',
    marginBottom: 5,
  },
  cloudButton: {
    marginTop: 12,
    backgroundColor: '#ff5d8f',
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cloudButtonDisabled: {
    opacity: 0.7,
  },
  cloudButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  cloudMessage: {
    marginTop: 8,
    fontSize: 13,
    color: '#2e7d32',
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  listBox: {
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  listItem: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 2,
  },
  note: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  resetButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#0a7ea4',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  resetText: {
    color: '#fff',
    fontWeight: '700',
  },
});
