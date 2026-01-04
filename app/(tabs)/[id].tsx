/**
 * Masa Detay Sayfası
 * Masa detayları, katılım isteği ve Challenge Mode (Zar At)
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { Table, TableRequest } from '@/types';
import { MapPin, Users, Coins, Dice6, Send } from 'lucide-react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function TableDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [table, setTable] = useState<Table | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);
  const [diceResult, setDiceResult] = useState<number | null>(null);
  const [hasRequested, setHasRequested] = useState(false);

  useEffect(() => {
    if (!id || id === 'undefined') {
      Alert.alert('Hata', 'Geçersiz masa ID');
      router.back();
      return;
    }
    fetchTable();
    checkExistingRequest();
  }, [id]);

  const fetchTable = async () => {
    try {
      const { data, error } = await supabase
        .from('tables')
        .select(`
          *,
          host:users!tables_host_id_fkey(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setTable(data as Table);
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Masa bulunamadı');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const checkExistingRequest = async () => {
    try {
      if (!id || id === 'undefined') return;
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('requests')
        .select('*')
        .eq('table_id', id)
        .eq('user_id', user.id)
        .single();

      if (data) {
        setHasRequested(true);
      }
    } catch (error) {
      // Request yok, devam et
    }
  };

  const handleRequest = async () => {
    try {
      if (!id || id === 'undefined') {
        Alert.alert('Hata', 'Geçersiz masa ID');
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Hata', 'Giriş yapmanız gerekiyor');
        return;
      }

      if (user.id === table?.host_id) {
        Alert.alert('Bilgi', 'Kendi masanıza katılamazsınız');
        return;
      }

      setRequestLoading(true);

      const { error } = await supabase.from('requests').insert({
        table_id: id,
        user_id: user.id,
        status: 'pending',
      });

      if (error) throw error;

      setHasRequested(true);
      Alert.alert('Başarılı', 'Katılım isteğiniz gönderildi!');
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Bir hata oluştu');
    } finally {
      setRequestLoading(false);
    }
  };

  const rollDice = () => {
    const result = Math.floor(Math.random() * 6) + 1;
    setDiceResult(result);

    // Sonuca göre ödeme kararı
    let paymentDecision = '';
    if (result <= 2) {
      paymentDecision = 'Ev Sahibi Ödüyor 🎉';
    } else if (result <= 4) {
      paymentDecision = 'Eşit Bölüşüm 💰';
    } else {
      paymentDecision = 'Misafir Ödüyor 🎲';
    }

    Alert.alert('Zar Sonucu', `Zar: ${result}\n\n${paymentDecision}`, [
      { text: 'Tamam' },
    ]);
  };

  if (loading || !table) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.start} />
      </View>
    );
  }

  const isFull = table.status === 'full' || table.current_guests >= table.max_guests;
  const isHost = false; // TODO: Get current user and check

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: table.location_lat,
            longitude: table.location_long,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          scrollEnabled={false}
        >
          <Marker
            coordinate={{
              latitude: table.location_lat,
              longitude: table.location_long,
            }}
            pinColor={Colors.activity[table.activity_type]}
          />
        </MapView>
      </View>

      {/* Content */}
      <View style={styles.detailsContainer}>
        <Text style={styles.venueName}>{table.venue_name}</Text>

        <View style={styles.locationRow}>
          <View style={{ marginRight: 8 }}>
            <MapPin size={16} color={Colors.text.secondary} />
          </View>
          <Text style={styles.locationText}>
            {table.location_lat.toFixed(4)}, {table.location_long.toFixed(4)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <View style={{ marginRight: 12 }}>
            <Users size={20} color={Colors.text.secondary} />
          </View>
          <Text style={styles.infoText}>
            {table.current_guests}/{table.max_guests} kişi
            {!isFull && ` • ${table.max_guests - table.current_guests} yer kaldı`}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <View style={{ marginRight: 12 }}>
            <Coins size={20} color={Colors.action} />
          </View>
          <Text style={styles.infoText}>
            {table.payment_preference === 'host_pays'
              ? 'Ev Sahibi Ödüyor'
              : table.payment_preference === 'split'
              ? 'Eşit Bölüşüm'
              : table.payment_preference === 'guest_pays'
              ? 'Misafir Ödüyor'
              : '🎲 Oyun Belirler'}
          </Text>
        </View>

        {table.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.description}>{table.description}</Text>
          </View>
        )}

        {table.host && (
          <View style={styles.hostContainer}>
            <Text style={styles.hostLabel}>Ev Sahibi:</Text>
            <Text style={styles.hostName}>{table.host.name}</Text>
          </View>
        )}

        {/* Challenge Mode - Zar At */}
        {table.payment_preference === 'game_decides' && (
          <View style={styles.challengeContainer}>
            <Text style={styles.challengeTitle}>🎲 Challenge Mode</Text>
            <Text style={styles.challengeDescription}>
              Ödeme şeklini belirlemek için zar atın!
            </Text>
            <Button
              title={diceResult ? `Zar: ${diceResult} - Tekrar At` : 'Zar At'}
              onPress={rollDice}
              variant="action"
              icon={<Dice6 size={20} color={Colors.background} />}
            />
          </View>
        )}

        {/* Request Button */}
        {!isHost && !isFull && (
          <Button
            title={hasRequested ? 'İstek Gönderildi ✓' : 'Katılım İsteği Gönder'}
            onPress={handleRequest}
            loading={requestLoading}
            disabled={hasRequested || isFull}
            icon={<Send size={20} color={Colors.text.primary} />}
          />
        )}

        {isFull && (
          <View style={styles.fullContainer}>
            <Text style={styles.fullText}>Bu masa dolu</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 32,
  },
  mapContainer: {
    height: 250,
    width: '100%',
  },
  map: {
    flex: 1,
  },
  detailsContainer: {
    padding: 16,
  },
  venueName: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 16,
    color: Colors.text.primary,
    fontWeight: '500',
  },
  descriptionContainer: {
    marginTop: 16,
    marginBottom: 16,
    padding: 16,
    backgroundColor: Colors.glass.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.glass.border,
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  hostContainer: {
    marginTop: 16,
    marginBottom: 16,
    padding: 16,
    backgroundColor: Colors.glass.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.glass.border,
  },
  hostLabel: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  hostName: {
    fontSize: 18,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  challengeContainer: {
    marginTop: 24,
    marginBottom: 24,
    padding: 20,
    backgroundColor: Colors.glass.background,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.action,
    alignItems: 'center',
  },
  challengeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.action,
    marginBottom: 8,
  },
  challengeDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  fullContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: Colors.glass.background,
    borderRadius: 12,
    alignItems: 'center',
  },
  fullText: {
    fontSize: 16,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
});

