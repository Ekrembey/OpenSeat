/**
 * Masa Oluşturma Sayfası
 * Yeni bir masa/davet oluşturmak için form
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Text, Alert, Platform } from 'react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { ActivityType, PaymentPreference } from '@/types';
import { MapPin, Users, Coins } from 'lucide-react-native';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function CreateScreen() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    venue_name: '',
    description: '',
    activity_type: 'coffee' as ActivityType,
    payment_preference: 'split' as PaymentPreference,
    max_guests: 4,
    vibe_tag: '',
    location: null as { latitude: number; longitude: number } | null,
  });

  const handleCreate = async () => {
    if (!formData.venue_name.trim()) {
      Alert.alert('Hata', 'Mekan adı gereklidir');
      return;
    }

    if (!formData.location) {
      Alert.alert('Hata', 'Lütfen konumunuzu alın');
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Hata', 'Giriş yapmanız gerekiyor');
        return;
      }

      const { error } = await supabase.from('tables').insert({
        host_id: user.id,
        venue_name: formData.venue_name,
        description: formData.description || null,
        activity_type: formData.activity_type,
        payment_preference: formData.payment_preference,
        max_guests: formData.max_guests,
        current_guests: 1,
        vibe_tag: formData.vibe_tag || null,
        location_lat: formData.location.latitude,
        location_long: formData.location.longitude,
        status: 'open',
      });

      if (error) throw error;

      Alert.alert('Başarılı', 'Masanız oluşturuldu!', [
        { text: 'Tamam', onPress: () => {
          // Formu temizle
          setFormData({
            venue_name: '',
            description: '',
            activity_type: 'coffee',
            payment_preference: 'split',
            max_guests: 4,
            vibe_tag: '',
            location: null,
          });
        }},
      ]);
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Konum izni gereklidir');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setFormData({
        ...formData,
        location: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
      });
      Alert.alert('Başarılı', 'Konumunuz alındı');
    } catch (error) {
      Alert.alert('Hata', 'Konum alınamadı');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Yeni Masa Oluştur</Text>

      <Input
        label="Mekan Adı *"
        placeholder="Örn: Starbucks Kadıköy"
        value={formData.venue_name}
        onChangeText={(text) => setFormData({ ...formData, venue_name: text })}
      />

      <Input
        label="Açıklama"
        placeholder="Masanız hakkında kısa bir açıklama..."
        value={formData.description}
        onChangeText={(text) => setFormData({ ...formData, description: text })}
        multiline
        numberOfLines={3}
      />

      <Input
        label="Vibe Etiketi"
        placeholder="Örn: Sessiz sohbet, Eğlenceli, İş görüşmesi"
        value={formData.vibe_tag}
        onChangeText={(text) => setFormData({ ...formData, vibe_tag: text })}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aktivite Tipi</Text>
        <View style={styles.optionsRow}>
          {(['coffee', 'meal', 'drink', 'party'] as ActivityType[]).map((type) => (
            <Button
              key={type}
              title={type === 'coffee' ? 'Kahve' : type === 'meal' ? 'Yemek' : type === 'drink' ? 'İçecek' : 'Parti'}
              onPress={() => setFormData({ ...formData, activity_type: type })}
              variant={formData.activity_type === type ? 'primary' : 'outline'}
              size="sm"
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ödeme Tercihi</Text>
        <View style={styles.optionsRow}>
          {(['host_pays', 'split', 'guest_pays', 'game_decides'] as PaymentPreference[]).map((payment) => (
            <Button
              key={payment}
              title={
                payment === 'host_pays'
                  ? 'Ben Öderim'
                  : payment === 'split'
                  ? 'Eşit Bölüşüm'
                  : payment === 'guest_pays'
                  ? 'Misafir Öder'
                  : '🎲 Oyun'
              }
              onPress={() => setFormData({ ...formData, payment_preference: payment })}
              variant={formData.payment_preference === payment ? 'primary' : 'outline'}
              size="sm"
            />
          ))}
        </View>
      </View>

      <Input
        label="Maksimum Misafir Sayısı"
        placeholder="4"
        value={formData.max_guests.toString()}
        onChangeText={(text) => {
          const num = parseInt(text) || 1;
          setFormData({ ...formData, max_guests: Math.max(1, Math.min(10, num)) });
        }}
        keyboardType="numeric"
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Konum</Text>
        <Button
          title={formData.location ? 'Konum Alındı ✓' : 'Konumumu Al'}
          onPress={getCurrentLocation}
          variant="outline"
          icon={<MapPin size={16} color={Colors.primary.start} />}
        />
        {formData.location && (
          <>
            <Text style={styles.locationText}>
              Lat: {formData.location.latitude.toFixed(4)}, Lng: {formData.location.longitude.toFixed(4)}
            </Text>
            {Platform.OS !== 'web' && (
              <View style={styles.mapPreview}>
                <MapView
                  provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                  style={styles.mapPreviewStyle}
                  region={{
                    latitude: formData.location.latitude,
                    longitude: formData.location.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                >
                  <Marker
                    coordinate={{
                      latitude: formData.location.latitude,
                      longitude: formData.location.longitude,
                    }}
                    pinColor={Colors.primary.start}
                  />
                </MapView>
              </View>
            )}
          </>
        )}
      </View>

      <Button
        title="Masayı Oluştur"
        onPress={handleCreate}
        loading={loading}
        disabled={!formData.venue_name.trim() || !formData.location}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  locationText: {
    color: Colors.text.secondary,
    fontSize: 12,
    marginTop: 8,
    marginBottom: 8,
  },
  mapPreview: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.glass.border,
  },
  mapPreviewStyle: {
    flex: 1,
  },
});

