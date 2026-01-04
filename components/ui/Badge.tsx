/**
 * Badge Bileşeni
 * Durum, aktivite tipi veya etiket göstermek için
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'status' | 'activity';
  color?: string;
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'default', color }) => {
  const getBackgroundColor = () => {
    if (color) return color;
    if (variant === 'status') return Colors.status.open;
    if (variant === 'activity') return Colors.activity.coffee;
    return Colors.primary.start;
  };

  return (
    <View style={[styles.badge, { backgroundColor: getBackgroundColor() }]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: Colors.text.primary,
    fontSize: 12,
    fontWeight: '600',
  },
});

