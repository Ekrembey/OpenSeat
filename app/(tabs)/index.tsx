/**
 * Ana Sayfa
 * Harita görünümü ve aşağıdan yukarı kayan masa listesi
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Dimensions, Text, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { TableCard } from '@/components/cards/TableCard';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/Colors';
import { Table, Location as LocationType } from '@/types';
import { supabase } from '@/lib/supabase';
import { Filter } from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const LIST_HEIGHT = SCREEN_HEIGHT * 0.5; // Ekranın yarısı kadar liste

export default function IndexScreen() {
  const [tables, setTables] = useState<Table[]>([]);
  const [filteredTables, setFilteredTables] = useState<Table[]>([]);
  const [userLocation, setUserLocation] = useState<LocationType | null>(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 41.0082, // İstanbul default
    longitude: 28.9784,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [filters, setFilters] = useState({
    activityType: null as string | null,
    paymentType: null as string | null,
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    requestLocationPermission();
    fetchTables();
    
    // Realtime subscription (hata yakalama ile)
    let subscription: any = null;
    try {
      subscription = supabase
        .channel('tables_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'tables',
          },
          () => {
            fetchTables();
          }
        )
        .subscribe();
    } catch (error) {
      console.error('Realtime subscription error:', error);
    }

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    applyFilters();
  }, [tables, filters]);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        const loc: LocationType = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };
        setUserLocation(loc);
        setMapRegion({
          latitude: loc.latitude,
          longitude: loc.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
    } catch (error) {
      console.error('Location permission error:', error);
    }
  };

  const fetchTables = async () => {
    try {
      const { data, error } = await supabase
        .from('tables')
        .select(`
          *,
          host:users!tables_host_id_fkey(*)
        `)
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        // Hata durumunda boş array set et, uygulama çökmesin
        setTables([]);
        return;
      }

      // Mesafe hesaplama (basit Haversine formülü)
      const tablesWithDistance = (data || []).map((table) => {
        let distance = null;
        if (userLocation) {
          distance = calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            table.location_lat,
            table.location_long
          );
        }
        return { ...table, distance };
      });

      setTables(tablesWithDistance as Table[]);
    } catch (error) {
      console.error('Error fetching tables:', error);
      // Hata durumunda boş array set et
      setTables([]);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Dünya yarıçapı (metre)
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const applyFilters = () => {
    let filtered = [...tables];

    if (filters.activityType) {
      filtered = filtered.filter((table) => table.activity_type === filters.activityType);
    }

    if (filters.paymentType) {
      filtered = filtered.filter((table) => table.payment_preference === filters.paymentType);
    }

    setFilteredTables(filtered);
  };

  const handleTablePress = (table: Table) => {
    setSelectedTable(table);
    setMapRegion({
      latitude: table.location_lat,
      longitude: table.location_long,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleMarkerPress = (table: Table) => {
    setSelectedTable(table);
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapContainer}>
        {Platform.OS !== 'web' ? (
          <MapView
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            region={mapRegion}
            onRegionChangeComplete={setMapRegion}
            showsUserLocation={!!userLocation}
            showsMyLocationButton={false}
            onMapReady={() => console.log('Map ready')}
            onError={(error) => console.error('Map error:', error)}
            onPress={(e) => {
              // Harita tıklama - marker'a yakın değilse seçimi temizle
              const { coordinate } = e.nativeEvent;
              const clickedTable = filteredTables.find((table) => {
                const distance = calculateDistance(
                  coordinate.latitude,
                  coordinate.longitude,
                  table.location_lat,
                  table.location_long
                );
                return distance < 100; // 100m içindeyse marker'a tıklanmış say
              });
              if (!clickedTable) {
                setSelectedTable(null);
              }
            }}
          >
            {filteredTables.map((table) => (
              <Marker
                key={table.id}
                coordinate={{
                  latitude: table.location_lat,
                  longitude: table.location_long,
                }}
                onPress={() => handleMarkerPress(table)}
                pinColor={Colors.activity[table.activity_type]}
              />
            ))}
          </MapView>
        ) : (
          <View style={[styles.map, styles.mapPlaceholder]}>
            <Text style={styles.mapPlaceholderText}>Harita görünümü web'de desteklenmiyor</Text>
          </View>
        )}

        {/* Filter Button */}
        <View style={styles.filterButtonContainer}>
          <Button
            title="Filtrele"
            onPress={() => setShowFilters(!showFilters)}
            variant="outline"
            size="sm"
            icon={<Filter size={16} color={Colors.primary.start} />}
          />
        </View>

        {/* Filters Panel */}
        {showFilters && (
          <View style={styles.filtersPanel}>
            <Text style={styles.filtersTitle}>Filtreler</Text>
            <View style={styles.filterButtons}>
              <Button
                title="Sadece Kahve"
                onPress={() =>
                  setFilters({
                    ...filters,
                    activityType: filters.activityType === 'coffee' ? null : 'coffee',
                  })
                }
                variant={filters.activityType === 'coffee' ? 'primary' : 'outline'}
                size="sm"
              />
              <Button
                title="Ismarlayanlar"
                onPress={() =>
                  setFilters({
                    ...filters,
                    paymentType: filters.paymentType === 'host_pays' ? null : 'host_pays',
                  })
                }
                variant={filters.paymentType === 'host_pays' ? 'primary' : 'outline'}
                size="sm"
              />
            </View>
          </View>
        )}
      </View>

      {/* Bottom Sheet - Table List */}
      <View style={styles.listContainer}>
        <View style={styles.listHandle} />
        <FlatList
          data={filteredTables}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TableCard table={item} onPress={handleTablePress} distance={item.distance || undefined} />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Henüz açık masa yok</Text>
              <Text style={styles.emptySubtext}>İlk masayı sen aç!</Text>
            </View>
          }
          ListHeaderComponent={filteredTables.length === 0 ? null : <View style={{ height: 8 }} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  filterButtonContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  },
  filtersPanel: {
    position: 'absolute',
    top: 70,
    right: 16,
    backgroundColor: Colors.glass.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.glass.border,
    minWidth: 200,
    zIndex: 1,
  },
  filtersTitle: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  filterButtons: {
    // gap removed for compatibility
  },
  listContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: LIST_HEIGHT,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.glass.border,
    paddingTop: 8,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  listHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.text.secondary,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 32,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    minHeight: 150,
  },
  emptyText: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    color: Colors.text.secondary,
    fontSize: 14,
  },
  mapPlaceholder: {
    backgroundColor: Colors.glass.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholderText: {
    color: Colors.text.secondary,
    fontSize: 16,
  },
});

