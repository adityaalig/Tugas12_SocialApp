import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar'; 
import * as Location from 'expo-location';
import Constants from 'expo-constants'; 
import { WebView } from 'react-native-webview';
import MapView from 'react-native-maps'; 

const PADDING_TOP = Platform.OS === 'android' ? 45 : 50;

export default function MapScreen() {
  const [userLoc, setUserLoc] = useState(null);
  const [dummyUsers, setDummyUsers] = useState([]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;

        let location = await Location.getLastKnownPositionAsync({});
        if (!location) { location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }); }

        if (isMounted && location) {
          setUserLoc(location.coords);
          setDummyUsers([
            { id: '1', name: 'Zoro', lat: location.coords.latitude + 0.002, lng: location.coords.longitude + 0.002 },
            { id: '2', name: 'Sanji', lat: location.coords.latitude - 0.004, lng: location.coords.longitude + 0.001 },
          ]);
        }
      } catch (e) { console.log("Map Error:", e); }
    })();
    return () => { isMounted = false; }; 
  }, []);

  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { padding: 0; margin: 0; }
        html, body, #map { height: 100vh; width: 100vw; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var lat = ${userLoc ? userLoc.latitude : -6.200000};
        var lng = ${userLoc ? userLoc.longitude : 106.816666};
        
        var map = L.map('map').setView([lat, lng], ${userLoc ? 15 : 12});
        
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap'
        }).addTo(map);

        ${userLoc ? `
          var userIcon = L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
          });
          L.marker([${userLoc.latitude}, ${userLoc.longitude}], {icon: userIcon}).addTo(map).bindPopup('<b>Lokasi Saya</b>').openPopup();
          
          L.circle([${userLoc.latitude}, ${userLoc.longitude}], { color: '#0095f6', fillColor: '#0095f6', fillOpacity: 0.1, radius: 800 }).addTo(map);
           
          var friendIcon = L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
          });
          L.marker([${dummyUsers.length > 0 ? dummyUsers[0].lat : -6.198}, ${dummyUsers.length > 0 ? dummyUsers[0].lng : 106.818}], {icon: friendIcon}).addTo(map).bindPopup('Zoro');
          L.marker([${dummyUsers.length > 1 ? dummyUsers[1].lat : -6.204}, ${dummyUsers.length > 1 ? dummyUsers[1].lng : 106.817}], {icon: friendIcon}).addTo(map).bindPopup('Sanji');
        ` : ''}
      </script>
    </body>
    </html>
  `;

  return (
    <View style={[styles.container, { paddingTop: Constants.statusBarHeight }]}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={true} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Radar</Text>
        <Text style={{fontSize: 16, color: '#0095f6', fontWeight: '600'}}>{dummyUsers.length} Teman</Text>
      </View>
      
      <View style={styles.mapArea}>
        {userLoc ? (
          <WebView 
            originWhitelist={['*']}
            source={{ html: mapHtml }} 
            style={{ flex: 1 }} 
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.loadingBg}>
            <ActivityIndicator size="large" color="#0095f6" />
            <Text style={{ marginTop: 10, color: '#8e8e8e' }}>Mencari satelit GPS...</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#dbdbdb', backgroundColor: '#FFFFFF' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#000', letterSpacing: -0.5 },
  mapArea: { flex: 1, backgroundColor: '#EFEFF4' },
  loadingBg: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});