import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar'; 
import { Feather } from '@expo/vector-icons'; 
import { useRoute, useNavigation } from '@react-navigation/native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library'; 
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants'; 

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const JSON_FILE_URI = FileSystem.documentDirectory + 'posts_data.json';

export default function HomeScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const [captionText, setCaptionText] = useState('');
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    loadPostsFromJson();
    registerForPushNotificationsAsync();
  }, []);

  useEffect(() => {
    if (route.params?.newImageUri) {
      const newPost = { id: Date.now().toString(), username: 'aditya_dev', imageUri: route.params.newImageUri, caption: 'Postingan baru dari Studio/Kamera! ✨' };
      setPosts(prev => { const updated = [newPost, ...prev]; savePostsToJson(updated); return updated; });
      navigation.setParams({ newImageUri: null });
    }
  }, [route.params?.newImageUri]);

  const loadPostsFromJson = async () => {
    try {
      const fileInfo = await FileSystem.getInfoAsync(JSON_FILE_URI);
      if (fileInfo.exists) {
        const jsonString = await FileSystem.readAsStringAsync(JSON_FILE_URI);
        setPosts(JSON.parse(jsonString));
      } else {
        setPosts([{ id: '1', username: 'aditya_dev', imageUri: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop', caption: 'Setup meja baru! 💻🔥' }]);
      }
    } catch (error) { console.log(error); }
  };

  const savePostsToJson = async (newPostsArray) => {
    try { await FileSystem.writeAsStringAsync(JSON_FILE_URI, JSON.stringify(newPostsArray), { encoding: FileSystem.EncodingType.UTF8 }); } catch (error) { console.log(error); }
  };

  const registerForPushNotificationsAsync = async () => {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', { name: 'default', importance: Notifications.AndroidImportance.MAX, vibrationPattern: [0, 250, 250, 250], lightColor: '#FF231F7C' });
    }
    await Notifications.requestPermissionsAsync();
  };

  const scheduleNotification = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Izin Ditolak', 'Buka pengaturan HP dan izinkan notifikasi.');
    await Notifications.scheduleNotificationAsync({ content: { title: "Pesan Baru 💬", body: "Dosen: Tugas praktikum kamu sudah sempurna!", sound: true }, trigger: null });
    Alert.alert('Sukses', 'Cek bilah notifikasi di atas layar!');
  };

  const createPost = () => {
    if (captionText.trim() === '') return;
    const newPost = { id: Date.now().toString(), username: 'aditya_dev', imageUri: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop', caption: captionText };
    const updated = [newPost, ...posts]; setPosts(updated); savePostsToJson(updated); setCaptionText('');
  };

  const saveToGallery = async (imageUrl) => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') return Alert.alert('Izin Ditolak', 'Butuh akses galeri.');
      
      let fileToSave = imageUrl;
      if (imageUrl.startsWith('http')) {
        const fileUri = FileSystem.cacheDirectory + `download_${Date.now()}.jpg`;
        const { uri } = await FileSystem.downloadAsync(imageUrl, fileUri);
        fileToSave = uri;
      }
      
      await MediaLibrary.saveToLibraryAsync(fileToSave);
      Alert.alert('Sukses', 'Gambar berhasil disimpan ke galeri HP!');
    } catch (error) { Alert.alert('Error', 'Gagal menyimpan: ' + error.message); }
  };

  const sharePost = async (imageUrl) => {
    try {
      if (!(await Sharing.isAvailableAsync())) return;
      let fileToShare = imageUrl;
      if (imageUrl.startsWith('http')) {
        const fileUri = FileSystem.cacheDirectory + `share_${Date.now()}.jpg`;
        const { uri } = await FileSystem.downloadAsync(imageUrl, fileUri);
        fileToShare = uri;
      }
      await Sharing.shareAsync(fileToShare);
    } catch (error) { Alert.alert('Error', 'Gagal membagikan postingan.'); }
  };

  return (
    <View style={[styles.mainContainer, { paddingTop: Constants.statusBarHeight }]}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={true} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Feed</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={scheduleNotification}>
          <Feather name="bell" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.composeBox}>
            <View style={styles.avatarMini} />
            <TextInput style={styles.inputBox} placeholder="Apa yang sedang terjadi?" placeholderTextColor="#8e8e8e" value={captionText} onChangeText={setCaptionText} multiline />
            {captionText.length > 0 && (
              <TouchableOpacity style={styles.postButton} onPress={createPost}>
                <Text style={styles.postButtonText}>Posting</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.divider} />

          {posts.map((item) => (
            <View key={item.id} style={styles.postCard}>
              <View style={styles.userInfo}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{item.username.charAt(0).toUpperCase()}</Text></View>
                <Text style={styles.username}>{item.username}</Text>
              </View>
              <Image source={{ uri: item.imageUri }} style={styles.postImage} />
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => saveToGallery(item.imageUri)}><Feather name="download" size={24} color="#262626" /></TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => sharePost(item.imageUri)}><Feather name="send" size={24} color="#262626" /></TouchableOpacity>
              </View>
              <View style={styles.captionContainer}>
                <Text style={styles.caption}><Text style={styles.captionUser}>{item.username} </Text>{item.caption}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFFFFF' }, 
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#dbdbdb' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#000', letterSpacing: -0.5 },
  iconBtn: { padding: 2 }, composeBox: { flexDirection: 'row', padding: 15, alignItems: 'flex-start' }, avatarMini: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#dbdbdb', marginRight: 12 }, inputBox: { flex: 1, fontSize: 15, color: '#000', paddingTop: 8, minHeight: 40 }, postButton: { backgroundColor: '#0095f6', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 6, alignSelf: 'flex-end', marginLeft: 10, marginTop: 5 }, postButtonText: { color: '#FFF', fontWeight: '600', fontSize: 14 }, divider: { height: 0.5, backgroundColor: '#dbdbdb' }, postCard: { marginBottom: 15 }, userInfo: { flexDirection: 'row', alignItems: 'center', padding: 12 }, avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#fafafa', borderWidth: 0.5, borderColor: '#dbdbdb', alignItems: 'center', justifyContent: 'center', marginRight: 10 }, avatarText: { color: '#262626', fontWeight: '600', fontSize: 14 }, username: { flex: 1, fontWeight: '600', fontSize: 14, color: '#262626' }, postImage: { width: '100%', aspectRatio: 4 / 5, backgroundColor: '#fafafa' }, actionRow: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 16 }, actionBtn: { paddingVertical: 2 }, captionContainer: { paddingHorizontal: 15 }, caption: { fontSize: 14, color: '#262626', lineHeight: 20 }, captionUser: { fontWeight: '600', color: '#262626' }, scrollContent: { paddingBottom: 20 },
});