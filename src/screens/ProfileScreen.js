import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, Platform, StatusBar as RNStatusBar } from 'react-native';
import { StatusBar } from 'expo-status-bar'; 
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Constants from 'expo-constants'; 

export default function ProfileScreen() {
  const navigation = useNavigation(); 
  const [postImage, setPostImage] = useState(null);

  useFocusEffect(
    useCallback(() => {
      RNStatusBar.setHidden(false);
      RNStatusBar.setBarStyle('dark-content');
      if (Platform.OS === 'android') { RNStatusBar.setBackgroundColor('#FFFFFF'); RNStatusBar.setTranslucent(false); }
    }, [])
  );

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 });
    if (!result.canceled) {
      try {
        const manipulated = await ImageManipulator.manipulateAsync(result.assets[0].uri, [{ resize: { width: 800 } }], { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG });
        setPostImage(manipulated.uri);
      } catch (error) { Alert.alert('Error', 'Gagal memproses gambar'); }
    }
  };

  const handleShare = () => {
    if (postImage) { navigation.navigate('Home', { newImageUri: postImage }); setPostImage(null); }
  };

  return (
    <View style={[styles.mainContainer, { paddingTop: Constants.statusBarHeight }]}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={true} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => setPostImage(null)}>
          {postImage && <Text style={styles.headerBtnText}>Batal</Text>}
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Postingan Baru</Text>
        
        <TouchableOpacity style={styles.headerBtn} onPress={handleShare}>
          {postImage && <Text style={[styles.headerBtnText, {color: '#0095f6', fontWeight: '600'}]}>Bagikan</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {postImage ? (
          <Image source={{ uri: postImage }} style={styles.previewImage} />
        ) : (
          <TouchableOpacity style={styles.emptyArea} onPress={pickImage} activeOpacity={0.7}>
            <View style={styles.uploadBox}>
              <Feather name="image" size={48} color="#8e8e8e" style={{marginBottom: 15}} />
              <Text style={styles.emptyTitle}>Pilih Foto</Text>
              <Text style={styles.emptySubtitle}>Ketuk untuk membuka galeri</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#dbdbdb' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#262626' }, 
  headerBtn: { width: 60, alignItems: 'center' }, 
  headerBtnText: { fontSize: 16, color: '#262626' },
  content: { flex: 1, backgroundColor: '#fafafa' },
  emptyArea: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  uploadBox: { width: '100%', paddingVertical: 60, borderWidth: 1.5, borderColor: '#dbdbdb', borderStyle: 'dashed', borderRadius: 16, alignItems: 'center', backgroundColor: '#FFFFFF' },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#262626', marginBottom: 6 }, emptySubtitle: { fontSize: 14, color: '#8e8e8e' },
  previewImage: { width: '100%', aspectRatio: 1 },
});