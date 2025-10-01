import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  TouchableOpacity,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Polyline } from 'react-native-maps';

import Button from '../components/Button';
import { Colors, FontSizes, Spacing, BorderRadius } from '../constants/theme';
import StorageService from '../services/StorageService';

const RouteSummaryScreen = ({ navigation, route }) => {
  const [routeData, setRouteData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [sharing, setSharing] = useState(false);

  const { routeStats, routeCoordinates, endLocation, activity } = route.params || {};

  useEffect(() => {
    if (routeStats && routeCoordinates) {
      // Data from live tracking
      setRouteData({
        stats: routeStats,
        coordinates: routeCoordinates,
        location: endLocation,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
      });
    } else if (activity) {
      // Data from activity card (viewing existing activity)
      setRouteData({
        stats: {
          distance: parseFloat(activity.distance) || 0,
          duration: activity.duration || '0 min',
          averageSpeed: 5.2, // Default average speed
          maxSpeed: 8.5, // Default max speed
        },
        coordinates: generateSampleCoordinates(), // Generate sample coordinates for demo
        location: activity.location,
        date: activity.date,
        time: '10:30 AM',
        type: activity.type,
      });
    }
  }, [routeStats, routeCoordinates, activity]);

  // Generate sample coordinates for demo purposes
  const generateSampleCoordinates = () => {
    const baseLatitude = 37.7749;
    const baseLongitude = -122.4194;
    const coordinates = [];
    
    for (let i = 0; i < 50; i++) {
      coordinates.push({
        latitude: baseLatitude + (Math.random() - 0.5) * 0.01,
        longitude: baseLongitude + (Math.random() - 0.5) * 0.01,
      });
    }
    
    return coordinates;
  };

  const getMapRegion = () => {
    if (!routeData?.coordinates || routeData.coordinates.length === 0) {
      return {
        latitude: 37.7749,
        longitude: -122.4194,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }

    const coordinates = routeData.coordinates;
    const latitudes = coordinates.map(coord => coord.latitude);
    const longitudes = coordinates.map(coord => coord.longitude);

    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);
    const minLng = Math.min(...longitudes);
    const maxLng = Math.max(...longitudes);

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const deltaLat = (maxLat - minLat) * 1.2; // Add padding
    const deltaLng = (maxLng - minLng) * 1.2; // Add padding

    return {
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: Math.max(deltaLat, 0.01),
      longitudeDelta: Math.max(deltaLng, 0.01),
    };
  };

  const formatDuration = (duration) => {
    if (typeof duration === 'string') {
      return duration;
    }
    
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes} min`;
  };

  const formatSpeed = (speed) => {
    if (!Number.isFinite(speed)) {
      return '0.0';
    }
    return speed.toFixed(1);
  };

  const formatDistance = (distance) => {
    if (!Number.isFinite(distance)) {
      return '0.0';
    }
    return distance.toFixed(1);
  };

  const handleSaveRoute = async () => {
    if (!routeData) return;

    setSaving(true);
    try {
      await StorageService.saveRoute({
        type: routeData.type || 'Paddling',
        location: routeData.location || 'Unknown Location',
        distance: formatDistance(routeData.stats.distance),
        duration: formatDuration(routeData.stats.duration),
        averageSpeed: formatSpeed(routeData.stats.averageSpeed),
        maxSpeed: formatSpeed(routeData.stats.maxSpeed),
        date: routeData.date,
        time: routeData.time,
        coordinates: routeData.coordinates,
      });

      Alert.alert('Success', 'Route saved successfully!');
    } catch (error) {
      console.error('Error saving route:', error);
      Alert.alert('Error', 'Failed to save route. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleShareRoute = async () => {
    if (!routeData) return;

    setSharing(true);
    try {
      // Create a simple text summary for sharing
      const shareText = `🚣‍♀️ SUP Paddling Session\n\n` +
        `📍 Location: ${routeData.location || 'Unknown'}\n` +
        `📏 Distance: ${formatDistance(routeData.stats.distance)} km\n` +
        `⏱️ Duration: ${formatDuration(routeData.stats.duration)}\n` +
        `🏃‍♀️ Avg Speed: ${formatSpeed(routeData.stats.averageSpeed)} km/h\n` +
        `⚡ Max Speed: ${formatSpeed(routeData.stats.maxSpeed)} km/h\n` +
        `📅 Date: ${routeData.date}\n\n` +
        `Shared from Paddle Tracker 🌊`;

      await Share.share({
        message: shareText,
        title: 'Share Route',
      });
    } catch (error) {
      console.error('Error sharing route:', error);
      Alert.alert('Error', 'Failed to share route. Please try again.');
    } finally {
      setSharing(false);
    }
  };

  const handleDeleteRoute = () => {
    Alert.alert(
      'Delete Route',
      'Are you sure you want to delete this route? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Simply navigate back without saving
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!routeData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.backgroundLight} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading route data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.backgroundLight} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={Colors.black} />
        </TouchableOpacity>
        <Text style={styles.title}>Route Summary</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            region={getMapRegion()}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
          >
            {routeData.coordinates && routeData.coordinates.length > 1 && (
              <Polyline
                coordinates={routeData.coordinates}
                strokeColor={Colors.primary}
                strokeWidth={4}
                lineCap="round"
                lineJoin="round"
              />
            )}
          </MapView>
          
          {/* Map Overlay Info */}
          <View style={styles.mapOverlay}>
            <Text style={styles.locationText}>{routeData.location}</Text>
            <Text style={styles.dateText}>{routeData.date} - {routeData.time}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Distance</Text>
              <Text style={styles.statValue}>
                {formatDistance(routeData.stats.distance)} <Text style={styles.statUnit}>km</Text>
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Avg. Speed</Text>
              <Text style={styles.statValue}>
                {formatSpeed(routeData.stats.averageSpeed)} <Text style={styles.statUnit}>km/h</Text>
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Duration</Text>
              <Text style={styles.statValue}>{formatDuration(routeData.stats.duration)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <View style={styles.actionButtons}>
          <Button
            title="Save"
            onPress={handleSaveRoute}
            loading={saving}
            variant="primary"
            size="large"
            style={styles.actionButton}
            icon={!saving && <Ionicons name="bookmark" size={20} color={Colors.white} style={{ marginRight: 8 }} />}
          />
          
          <Button
            title="Share"
            onPress={handleShareRoute}
            loading={sharing}
            variant="secondary"
            size="large"
            style={styles.actionButton}
            icon={!sharing && <Ionicons name="share" size={20} color={Colors.black} style={{ marginRight: 8 }} />}
          />
        </View>
        
        <Button
          title="Delete Route"
          onPress={handleDeleteRoute}
          variant="outline"
          size="large"
          style={[styles.deleteButton, { borderColor: Colors.red }]}
          textStyle={{ color: Colors.red }}
          icon={<Ionicons name="trash" size={20} color={Colors.red} style={{ marginRight: 8 }} />}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FontSizes.lg,
    color: Colors.gray,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: `${Colors.lightGray}30`,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.black,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  mapContainer: {
    height: 250,
    margin: Spacing.md,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
  },
  locationText: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.white,
  },
  dateText: {
    fontSize: FontSizes.sm,
    color: Colors.white,
    opacity: 0.8,
  },
  statsContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  statItem: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statLabel: {
    fontSize: FontSizes.sm,
    color: Colors.gray,
    marginBottom: 4,
  },
  statValue: {
    fontSize: FontSizes['2xl'],
    fontWeight: 'bold',
    color: Colors.black,
  },
  statUnit: {
    fontSize: FontSizes.base,
    fontWeight: 'normal',
  },
  actions: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  deleteButton: {
    backgroundColor: 'transparent',
  },
});

export default RouteSummaryScreen;
