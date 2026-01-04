/**
 * TableCard Bileşeni
 * Masa kartı - Glassmorphism efektli, harita ve liste görünümlerinde kullanılır
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Users, Coins, Clock } from 'lucide-react-native';
import { Colors } from '@/constants/Colors';
import { TableCardProps, ActivityType, PaymentPreference } from '@/types';
import { useRouter } from 'expo-router';
import { Badge } from '../ui/Badge';

const getActivityTypeLabel = (type: ActivityType): string => {
  const labels: Record<ActivityType, string> = {
    meal: 'Yemek',
    coffee: 'Kahve',
    drink: 'İçecek',
    party: 'Parti',
  };
  return labels[type];
};

const getPaymentLabel = (payment: PaymentPreference): string => {
  const labels: Record<PaymentPreference, string> = {
    host_pays: 'Ev Sahibi Ödüyor',
    split: 'Eşit Bölüşüm',
    guest_pays: 'Misafir Ödüyor',
    game_decides: '🎲 Oyun Belirler',
  };
  return labels[payment];
};

const getActivityColor = (type: ActivityType): string => {
  return Colors.activity[type];
};

export const TableCard: React.FC<TableCardProps> = ({ table, onPress, distance }) => {
  const router = useRouter();
  
  const handlePress = () => {
    if (onPress) {
      onPress(table);
    } else {
      router.push(`/(tabs)/${table.id}`);
    }
  };

  const isFull = table.status === 'full' || table.current_guests >= table.max_guests;
  const spotsLeft = table.max_guests - table.current_guests;

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <View style={styles.card}>
        <LinearGradient
          colors={[Colors.glass.background, `${Colors.glass.background}DD`]}
          style={styles.gradient}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Badge
                label={getActivityTypeLabel(table.activity_type)}
                variant="activity"
                color={getActivityColor(table.activity_type)}
              />
              {table.vibe_tag && (
                <Badge label={table.vibe_tag} variant="default" color={Colors.primary.start} />
              )}
            </View>
            <Badge
              label={isFull ? 'Dolu' : 'Açık'}
              variant="status"
              color={isFull ? Colors.status.full : Colors.status.open}
            />
          </View>

          {/* Venue Name */}
          <Text style={styles.venueName}>{table.venue_name}</Text>

          {/* Location */}
          <View style={styles.locationRow}>
            <View style={{ marginRight: 6 }}>
              <MapPin size={16} color={Colors.text.secondary} />
            </View>
            <Text style={styles.locationText}>
              {distance ? `${(distance / 1000).toFixed(1)} km` : 'Konum bilgisi yok'}
            </Text>
          </View>

          {/* Guests Info */}
          <View style={styles.guestsRow}>
            <View style={{ marginRight: 6 }}>
              <Users size={16} color={Colors.text.secondary} />
            </View>
            <Text style={styles.guestsText}>
              {table.current_guests}/{table.max_guests} kişi
              {!isFull && ` • ${spotsLeft} yer kaldı`}
            </Text>
          </View>

          {/* Payment Info */}
          <View style={styles.paymentRow}>
            <View style={{ marginRight: 6 }}>
              <Coins size={16} color={Colors.action} />
            </View>
            <Text style={styles.paymentText}>{getPaymentLabel(table.payment_preference)}</Text>
          </View>

          {/* Host Info */}
          {table.host && (
            <View style={styles.hostRow}>
              <Text style={styles.hostLabel}>Ev Sahibi: </Text>
              <Text style={styles.hostName}>{table.host.name}</Text>
            </View>
          )}

          {/* Description */}
          {table.description && (
            <Text style={styles.description} numberOfLines={2}>
              {table.description}
            </Text>
          )}

          {/* Time */}
          <View style={styles.timeRow}>
            <Clock size={14} color={Colors.text.muted} />
            <Text style={styles.timeText}>
              {new Date(table.created_at).toLocaleTimeString('tr-TR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.glass.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  gradient: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  venueName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  locationText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  guestsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  guestsText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  paymentText: {
    fontSize: 14,
    color: Colors.action,
    fontWeight: '600',
  },
  hostRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  hostLabel: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  hostName: {
    fontSize: 14,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: Colors.text.muted,
  },
});

