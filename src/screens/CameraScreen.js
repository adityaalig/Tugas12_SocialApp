import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export default function CameraScreen() {
  const navigation = useNavigation();
  const [perm, requestPerm] = useCameraPermissions();
  const [photo, setPhoto] = useState(null);
  const [facing, setFacing] = useState('back');
  const [flash, setFlash] = useState('off');
  
  const [timer, setTimer] = useState(null);
  const [isCounting, setIsCounting] = useState(false);
  const camRef = useRef(null);

  useEffect(() => { return () => { if (timer) clearInterval(timer); }; }, [timer]);

  const startCountdown = () => {
    if (isCounting) return;
    setIsCounting(true);
    let count = 3;
    setTimer(count);
    const interval = setInterval(async () => {
      count -= 1;
      if (count > 0) { setTimer(count); } 
      else {
        clearInterval(interval);
        setTimer(null);
        setIsCounting(false);
        if (camRef.current) {
          const pic = await camRef.current.takePictureAsync({ quality: 0.8 });
          setPhoto(pic.uri);
        }
      }
    }, 1000);
  };

  if (!perm?.granted) {
    return (
      <SafeAreaView style={styles.center}>
        <View style={styles.permissionBox}>
          <Ionicons name="camera-outline" size={48} color="#262626" style={{marginBottom: 15}} />
          <Text style={styles.textTitle}>Akses Kamera</Text>
          <Text style={styles.textDesc}>Kami membutuhkan izin untuk menggunakan kamera agar Anda bisa mengambil foto.</Text>
          
          <TouchableOpacity style={styles.primaryBtn} onPress={requestPerm}>
            <Text style={styles.primaryBtnText}>Beri Akses</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.secondaryBtnText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      {photo ? (
        <View style={styles.container}>
          <Image source={{ uri: photo }} style={styles.preview} />
          
          <SafeAreaView style={styles.previewControls} edges={['bottom']}>
            <TouchableOpacity style={styles.previewBtnOutline} onPress={() => setPhoto(null)}>
              <Text style={styles.previewBtnOutlineText}>Ulangi</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.previewBtnSolid} onPress={() => {
              navigation.navigate('Home', { newImageUri: photo });
              setPhoto(null);
            }}>
              <Text style={styles.previewBtnSolidText}>Gunakan</Text>
            </TouchableOpacity>
          </SafeAreaView>
        </View>
      ) : (
        <CameraView ref={camRef} style={styles.camera} facing={facing} enableTorch={flash === 'on'}>
          <SafeAreaView style={styles.topBar} edges={['top']}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Home')}>
              <Ionicons name="close" size={28} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => setFlash(f => (f === 'off' ? 'on' : 'off'))}>
              <Ionicons name={flash === 'on' ? "flash" : "flash-off"} size={24} color="#FFF" />
            </TouchableOpacity>
          </SafeAreaView>

          {timer !== null && (
            <View style={styles.timerOverlay}>
              <Text style={styles.timerText}>{timer}</Text>
            </View>
          )}

          <SafeAreaView style={styles.bottomControls} edges={['bottom']}>
            <View style={styles.sideBtnPlaceholder} />
            <TouchableOpacity style={[styles.shutterRing, isCounting && styles.shutterDisabled]} onPress={startCountdown} disabled={isCounting}>
              <View style={styles.shutterInner} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.sideBtn} onPress={() => setFacing(f => (f === 'back' ? 'front' : 'back'))}>
              <Ionicons name="camera-reverse-outline" size={32} color="#FFF" />
            </TouchableOpacity>
          </SafeAreaView>
        </CameraView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fafafa', padding: 20 },
  permissionBox: { backgroundColor: '#FFF', padding: 30, borderRadius: 16, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: '#dbdbdb' },
  textTitle: { fontSize: 18, color: '#262626', fontWeight: '700', marginBottom: 8 },
  textDesc: { fontSize: 14, color: '#8e8e8e', textAlign: 'center', marginBottom: 25, lineHeight: 20 },
  primaryBtn: { backgroundColor: '#0095f6', width: '100%', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  secondaryBtn: { backgroundColor: '#FFF', width: '100%', paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#dbdbdb', alignItems: 'center' },
  secondaryBtnText: { color: '#262626', fontSize: 15, fontWeight: '600' },
  camera: { flex: 1, justifyContent: 'space-between' },
  preview: { flex: 1, resizeMode: 'cover' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 10 },
  iconBtn: { padding: 10 },
  timerOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', zIndex: -1 },
  timerText: { fontSize: 100, fontWeight: '400', color: '#FFF', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 10 },
  bottomControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 30, paddingBottom: 40 },
  sideBtnPlaceholder: { width: 50 },
  sideBtn: { width: 50, alignItems: 'center' },
  shutterRing: { width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  shutterInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFF' },
  shutterDisabled: { opacity: 0.5 },
  previewControls: { position: 'absolute', bottom: 0, width: '100%', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 30, backgroundColor: 'rgba(0,0,0,0.4)', paddingTop: 20 },
  previewBtnOutline: { flex: 1, paddingVertical: 14, borderRadius: 30, borderWidth: 1.5, borderColor: '#FFF', alignItems: 'center', marginRight: 8, backgroundColor: 'rgba(0,0,0,0.3)' },
  previewBtnOutlineText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  previewBtnSolid: { flex: 1, paddingVertical: 14, borderRadius: 30, backgroundColor: '#FFF', alignItems: 'center', marginLeft: 8 },
  previewBtnSolidText: { color: '#000', fontSize: 15, fontWeight: '600' },
});