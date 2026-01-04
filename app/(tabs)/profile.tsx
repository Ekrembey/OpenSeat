/**
 * Profil Sayfası
 * Kullanıcı profili ve ayarlar
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, ScrollView, Alert } from 'react-native';
import { Colors } from '@/constants/Colors';
import { Button } from '@/components/ui/Button';
import { LogOut, User as UserIcon, LogIn } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
    
    // Auth state değişikliklerini dinle
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!user) {
      Alert.alert('Bilgi', 'Zaten giriş yapmamışsınız');
      return;
    }

    Alert.alert(
      'Çıkış Yap',
      'Çıkış yapmak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase.auth.signOut();
            if (error) {
              Alert.alert('Hata', error.message);
            } else {
              setUser(null);
              Alert.alert('Başarılı', 'Çıkış yapıldı');
            }
          },
        },
      ]
    );
  };

  const handleLogin = () => {
    Alert.alert('Giriş', 'Giriş özelliği yakında eklenecek');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <UserIcon size={64} color={Colors.text.primary} />
        </View>
        <Text style={styles.name}>Kullanıcı</Text>
        <Text style={styles.bio}>Profil bilgileriniz burada görünecek</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hesap</Text>
        {user ? (
          <Button
            title="Çıkış Yap"
            onPress={handleLogout}
            variant="outline"
            icon={<LogOut size={16} color={Colors.primary.start} />}
          />
        ) : (
          <Button
            title="Giriş Yap"
            onPress={handleLogin}
            variant="primary"
            icon={<LogIn size={16} color={Colors.text.primary} />}
          />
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
  content: {
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 32,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.glass.background,
    borderWidth: 2,
    borderColor: Colors.glass.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  bio: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
});

