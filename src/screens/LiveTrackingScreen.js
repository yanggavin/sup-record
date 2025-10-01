import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  AppState,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Polyline } from 'react-native-maps';

import Button from '../components/Button';
import LocationService from '../services/LocationService';
import StorageService from '../services/StorageService';
import { Colors, FontSizes, Spacing, BorderRadius } from '../constants/theme';

const INITIAL_STATS = {
  distance: 0,
  duration: 0,
  averageSpeed: 0,
  maxSpeed: 0,
  currentSpeed: 0,
};

const LiveTrackingScreen = ({ navigation }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [routeStats, setRouteStats] = useState({ ...INITIAL_STATS });
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [region, setRegion] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  
  const mapRef = useRef(null);
  const startTime = useRef(null);
  const pausedTime = useRef(0);
  const timerInterval = useRef(null);
  const pauseTimestamp = useRef(null);

  useEffect(() => {
    initializeTracking();
    
    // Handle app state changes
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === 'background' && isTracking) {
        // App went to background while tracking
        console.log('App backgrounded while tracking');
      } else if (nextAppState === 'active' && isTracking) {
        // App came back to foreground while tracking
        console.log('App foregrounded while tracking');
        updateRouteStats();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      LocationService.stopTracking();
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
      subscription?.remove();
    };
  }, []);

  const initializeTracking = async () => {
    try {
      const settings = await StorageService.getSettings();
      LocationService.setAutoPauseEnabled(
        settings.autoPauseEnabled ?? false,
        settings.speedThreshold ?? 1.0
      );

      // Get initial position to center map
      const position = await LocationService.getCurrentPosition();
      if (position) {
        setCurrentLocation(position);
        setRegion({
          latitude: position.latitude,
          longitude: position.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
      
      // Start tracking immediately
      startTracking();
    } catch (error) {
      console.error('Error initializing tracking:', error);
      Alert.alert('Error', 'Failed to initialize GPS tracking');
    }
  };

  const startTracking = async () => {
    try {
      const success = await LocationService.startTracking(
        handleLocationUpdate,
        handleLocationError,
        { resetRoute: true }
      );

      if (success) {
        setIsTracking(true);
        setIsPaused(false);
        startTime.current = Date.now();
        pausedTime.current = 0;
        pauseTimestamp.current = null;
        
        // Start timer
        timerInterval.current = setInterval(updateTimer, 1000);
      } else {
        Alert.alert('Error', 'Failed to start location tracking');
      }
    } catch (error) {
      console.error('Error starting tracking:', error);
      Alert.alert('Error', 'Failed to start tracking');
    }
  };

  const pauseTracking = () => {
    if (isTracking && !isPaused) {
      LocationService.stopTracking();
      setIsPaused(true);
      pauseTimestamp.current = Date.now();
      
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    }
  };

  const resumeTracking = async () => {
    if (isTracking && isPaused) {
      const success = await LocationService.startTracking(
        handleLocationUpdate,
        handleLocationError,
        { resetRoute: false }
      );

      if (success) {
        setIsPaused(false);
        if (pauseTimestamp.current) {
          pausedTime.current += Date.now() - pauseTimestamp.current;
          pauseTimestamp.current = null;
        }
        // Resume timer
        timerInterval.current = setInterval(updateTimer, 1000);
      }
    }
  };

  const stopTracking = () => {
    LocationService.stopTracking();
    setIsTracking(false);
    setIsPaused(false);
    
    if (timerInterval.current) {
      clearInterval(timerInterval.current);
    }
    pauseTimestamp.current = null;

    // Navigate to route summary with final stats
    const finalStats = LocationService.getRouteStats();
    const routeData = LocationService.getRouteData();
    LocationService.clearRouteData();
    
    navigation.navigate('RouteSummary', {
      routeStats: finalStats,
      routeCoordinates: routeData,
      endLocation: currentLocation,
    });

    setRouteStats({ ...INITIAL_STATS });
    setRouteCoordinates([]);
    setRegion(null);
    setCurrentLocation(null);
    startTime.current = null;
    pausedTime.current = 0;
  };

  const handleLocationUpdate = (position, routeData) => {
    setCurrentLocation(position);
    
    // Update route coordinates for map
    const coords = routeData.map(point => ({
      latitude: point.latitude,
      longitude: point.longitude,
    }));
    setRouteCoordinates(coords);

    // Update current speed
    const currentSpeed = position.speed ? position.speed * 3.6 : 0; // Convert to km/h
    setRouteStats(prev => ({
      ...prev,
      currentSpeed: Math.max(0, currentSpeed),
    }));

    // Center map on current location
    if (mapRef.current && coords.length > 0) {
      mapRef.current.animateToRegion({
        latitude: position.latitude,
        longitude: position.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }

    updateRouteStats();
  };

  const handleLocationError = (error) => {
    console.error('Location error:', error);
    Alert.alert('Location Error', 'Failed to get location. Please check your GPS settings.');
  };

  const updateTimer = () => {
    if (startTime.current && !isPaused) {
      const elapsed = (Date.now() - startTime.current - pausedTime.current) / 1000;
      setRouteStats(prev => ({
        ...prev,
        duration: elapsed,
      }));
    }
  };

  const updateRouteStats = () => {
    const stats = LocationService.getRouteStats();
    setRouteStats(prev => ({
      ...stats,
      currentSpeed: prev.currentSpeed, // Keep current speed from location updates
      duration: prev.duration, // Keep timer duration
    }));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatSpeed = (speed) => {
    return speed.toFixed(1);
  };

  const formatDistance = (distance) => {
    return distance.toFixed(2);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.backgroundLight} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          {isPaused ? 'Paused' : 'Tracking Live'}
        </Text>
        <View style={styles.statusIndicator}>
          <View style={[styles.statusDot, { backgroundColor: isPaused ? Colors.red : Colors.green }]} />
        </View>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        {region && (
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={region}
            showsUserLocation
            showsMyLocationButton
            followsUserLocation
            toolbarEnabled={false}
          >
            {routeCoordinates.length > 1 && (
              <Polyline
                coordinates={routeCoordinates}
                strokeColor={Colors.primary}
                strokeWidth={4}
                lineCap="round"
                lineJoin="round"
              />
            )}
          </MapView>
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Speed</Text>
            <Text style={styles.statValue}>
              {formatSpeed(routeStats.currentSpeed)} <Text style={styles.statUnit}>km/h</Text>
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>
              {formatDistance(routeStats.distance)} <Text style={styles.statUnit}>km</Text>
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Time</Text>
            <Text style={styles.statValue}>{formatTime(routeStats.duration)}</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <View style={styles.controlsGrid}>
          <Button
            title={isPaused ? "Resume" : "Pause"}
            onPress={isPaused ? resumeTracking : pauseTracking}
            variant="primary"
            size="large"
            style={styles.controlButton}
            icon={
              <Ionicons 
                name={isPaused ? "play" : "pause"} 
                size={20} 
                color={Colors.white} 
                style={{ marginRight: 8 }} 
              />
            }
          />
          
          <Button
            title="End"
            onPress={() => {
              Alert.alert(
                'End Session',
                'Are you sure you want to end this tracking session?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'End', onPress: stopTracking, style: 'destructive' },
                ]
              );
            }}
            variant="danger"
            size="large"
            style={styles.controlButton}
            icon={
              <Ionicons 
                name="stop" 
                size={20} 
                color={Colors.white} 
                style={{ marginRight: 8 }} 
              />
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundLight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    position: 'relative',
  },
  title: {
    fontSize: FontSizes['2xl'],
    fontWeight: 'bold',
    color: Colors.black,
  },
  statusIndicator: {
    position: 'absolute',
    right: Spacing.md,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  mapContainer: {
    flex: 1,
    margin: Spacing.md,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  statsContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  statItem: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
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
    fontSize: FontSizes['3xl'],
    fontWeight: 'bold',
    color: Colors.black,
  },
  statUnit: {
    fontSize: FontSizes.xl,
    fontWeight: 'normal',
  },
  controls: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  controlsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  controlButton: {
    flex: 1,
  },
});

export default LiveTrackingScreen;
