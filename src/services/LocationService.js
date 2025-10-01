import * as Location from 'expo-location';
import { Alert } from 'react-native';

class LocationService {
  constructor() {
    this.isTracking = false;
    this.watchId = null;
    this.routeData = [];
    this.currentPosition = null;
    this.onLocationUpdate = null;
    this.onError = null;
    
    // Auto-pause functionality
    this.autoPauseEnabled = false;
    this.speedThreshold = 1.0; // km/h
    this.isAutoPaused = false;
    this.lowSpeedCount = 0;
    this.pauseThresholdCount = 3; // Pause after 3 consecutive low speed readings
    this.resumeThresholdCount = 2; // Resume after 2 consecutive normal speed readings
  }

  // Request location permissions
  async requestPermissions() {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'This app needs location access to track your paddling routes.',
          [{ text: 'OK' }]
        );
        return false;
      }

      // Request background permissions for continuous tracking
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      if (backgroundStatus !== 'granted') {
        Alert.alert(
          'Background Location',
          'For continuous tracking, please enable background location access in your device settings.',
          [{ text: 'OK' }]
        );
      }

      return true;
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  // Check if location services are enabled
  async checkLocationEnabled() {
    try {
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable location services in your device settings to use this feature.',
          [{ text: 'OK' }]
        );
      }
      return enabled;
    } catch (error) {
      console.error('Error checking location services:', error);
      return false;
    }
  }

  // Get current position
  async getCurrentPosition() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
        maximumAge: 10000,
      });
      
      this.currentPosition = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude,
        accuracy: location.coords.accuracy,
        speed: location.coords.speed,
        heading: location.coords.heading,
        timestamp: location.timestamp,
      };
      
      return this.currentPosition;
    } catch (error) {
      console.error('Error getting current position:', error);
      if (this.onError) {
        this.onError(error);
      }
      return null;
    }
  }

  // Start tracking location
  async startTracking(onLocationUpdate, onError, options = {}) {
    const { resetRoute = true } = options;
    try {
      // Check permissions and services
      const hasPermissions = await this.requestPermissions();
      const servicesEnabled = await this.checkLocationEnabled();
      
      if (!hasPermissions || !servicesEnabled) {
        return false;
      }

      this.onLocationUpdate = onLocationUpdate;
      this.onError = onError;
      this.isTracking = true;
      if (resetRoute) {
        this.routeData = [];
      }

      if (this.watchId) {
        this.watchId.remove();
        this.watchId = null;
      }

      // Start watching position
      this.watchId = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000, // Update every second
          distanceInterval: 5, // Update every 5 meters
        },
        (location) => {
          const position = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude,
            accuracy: location.coords.accuracy,
            speed: location.coords.speed,
            heading: location.coords.heading,
            timestamp: location.timestamp,
          };

          this.currentPosition = position;
          this.routeData.push(position);

          // Check for auto-pause
          this.checkAutoPause(position);

          if (this.onLocationUpdate) {
            this.onLocationUpdate(position, this.routeData);
          }
        }
      );

      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      if (this.onError) {
        this.onError(error);
      }
      return false;
    }
  }

  // Stop tracking location
  stopTracking() {
    if (this.watchId) {
      this.watchId.remove();
      this.watchId = null;
    }
    this.isTracking = false;
    this.onLocationUpdate = null;
    this.onError = null;
  }

  // Get route statistics
  getRouteStats() {
    if (this.routeData.length === 0) {
      return {
        distance: 0,
        duration: 0,
        averageSpeed: 0,
        maxSpeed: 0,
        points: 0,
      };
    }

    let totalDistance = 0;
    let maxSpeed = 0;
    let totalSpeed = 0;
    let speedCount = 0;

    for (let i = 1; i < this.routeData.length; i++) {
      const prev = this.routeData[i - 1];
      const curr = this.routeData[i];

      // Calculate distance between points using Haversine formula
      const distance = this.calculateDistance(
        prev.latitude,
        prev.longitude,
        curr.latitude,
        curr.longitude
      );
      totalDistance += distance;

      // Track speed stats
      if (curr.speed !== null && curr.speed >= 0) {
        maxSpeed = Math.max(maxSpeed, curr.speed);
        totalSpeed += curr.speed;
        speedCount++;
      }
    }

    const duration = this.routeData.length > 0 
      ? (this.routeData[this.routeData.length - 1].timestamp - this.routeData[0].timestamp) / 1000
      : 0;

    const averageSpeed = speedCount > 0 ? totalSpeed / speedCount : 0;

    return {
      distance: totalDistance / 1000, // Convert to kilometers
      duration: duration,
      averageSpeed: averageSpeed * 3.6, // Convert m/s to km/h
      maxSpeed: maxSpeed * 3.6, // Convert m/s to km/h
      points: this.routeData.length,
    };
  }

  // Calculate distance between two coordinates using Haversine formula
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Convert degrees to radians
  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  // Get current route data
  getRouteData() {
    return this.routeData;
  }

  // Clear route data
  clearRouteData() {
    this.routeData = [];
  }

  // Check if currently tracking
  getIsTracking() {
    return this.isTracking;
  }

  // Auto-pause functionality
  setAutoPauseEnabled(enabled, threshold = 1.0) {
    this.autoPauseEnabled = enabled;
    this.speedThreshold = threshold;
    this.isAutoPaused = false;
    this.lowSpeedCount = 0;
  }

  checkAutoPause(position) {
    if (!this.autoPauseEnabled || !this.isTracking) {
      return;
    }

    const speed = position.speed ? position.speed * 3.6 : 0; // Convert to km/h

    if (speed < this.speedThreshold) {
      this.lowSpeedCount++;
      
      if (!this.isAutoPaused && this.lowSpeedCount >= this.pauseThresholdCount) {
        this.isAutoPaused = true;
        console.log('Auto-pause triggered');
        // Notify about auto-pause
        if (this.onLocationUpdate) {
          this.onLocationUpdate(position, this.routeData, { autoPaused: true });
        }
      }
    } else {
      if (this.isAutoPaused && this.lowSpeedCount > 0) {
        this.lowSpeedCount--;
        
        if (this.lowSpeedCount <= this.resumeThresholdCount) {
          this.isAutoPaused = false;
          console.log('Auto-resume triggered');
          // Notify about auto-resume
          if (this.onLocationUpdate) {
            this.onLocationUpdate(position, this.routeData, { autoResumed: true });
          }
        }
      } else {
        this.lowSpeedCount = 0;
      }
    }
  }

  getIsAutoPaused() {
    return this.isAutoPaused;
  }
}

// Export singleton instance
export default new LocationService();
