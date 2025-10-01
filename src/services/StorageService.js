import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  SAVED_ROUTES: 'savedRoutes',
  RECENT_ACTIVITIES: 'recentActivities',
  APP_SETTINGS: 'appSettings',
  USER_PREFERENCES: 'userPreferences',
};

class StorageService {
  // Routes Management
  async saveRoute(routeData) {
    try {
      const routes = await this.getSavedRoutes();
      const newRoute = {
        id: Date.now().toString(),
        ...routeData,
        timestamp: Date.now(),
      };
      
      routes.unshift(newRoute);
      
      // Keep only last 100 routes
      if (routes.length > 100) {
        routes.splice(100);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.SAVED_ROUTES, JSON.stringify(routes));
      
      // Update recent activities
      await this.updateRecentActivities(routes);
      
      return newRoute;
    } catch (error) {
      console.error('Error saving route:', error);
      throw error;
    }
  }

  async getSavedRoutes() {
    try {
      const routes = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_ROUTES);
      return routes ? JSON.parse(routes) : [];
    } catch (error) {
      console.error('Error getting saved routes:', error);
      return [];
    }
  }

  async deleteRoute(routeId) {
    try {
      const routes = await this.getSavedRoutes();
      const filteredRoutes = routes.filter(route => route.id !== routeId);
      await AsyncStorage.setItem(STORAGE_KEYS.SAVED_ROUTES, JSON.stringify(filteredRoutes));
      
      // Update recent activities
      await this.updateRecentActivities(filteredRoutes);
      
      return filteredRoutes;
    } catch (error) {
      console.error('Error deleting route:', error);
      throw error;
    }
  }

  // Recent Activities Management
  async updateRecentActivities(routes = null) {
    try {
      if (!routes) {
        routes = await this.getSavedRoutes();
      }
      
      const recentActivities = routes.slice(0, 20).map(route => ({
        id: route.id,
        type: route.type || 'Paddling',
        location: route.location || 'Unknown Location',
        distance: route.distance,
        duration: route.duration,
        date: route.date,
        timestamp: route.timestamp,
      }));
      
      await AsyncStorage.setItem(STORAGE_KEYS.RECENT_ACTIVITIES, JSON.stringify(recentActivities));
      return recentActivities;
    } catch (error) {
      console.error('Error updating recent activities:', error);
      throw error;
    }
  }

  async getRecentActivities() {
    try {
      const activities = await AsyncStorage.getItem(STORAGE_KEYS.RECENT_ACTIVITIES);
      if (activities) {
        return JSON.parse(activities);
      }
      
      // If no activities, return sample data
      const sampleActivities = [
        {
          id: 'sample1',
          type: 'Kayaking',
          location: 'Lake Serenity',
          distance: '4.0',
          duration: '46 min',
          date: 'July 24, 2024',
          timestamp: Date.now() - 86400000, // 1 day ago
        },
        {
          id: 'sample2',
          type: 'Canoeing',
          location: 'River Rapids',
          distance: '6.8',
          duration: '1h 15min',
          date: 'July 20, 2024',
          timestamp: Date.now() - 345600000, // 4 days ago
        },
        {
          id: 'sample3',
          type: 'Paddleboarding',
          location: 'Coastal Cruise',
          distance: '6.1',
          duration: '58 min',
          date: 'July 18, 2024',
          timestamp: Date.now() - 518400000, // 6 days ago
        },
      ];
      
      await AsyncStorage.setItem(STORAGE_KEYS.RECENT_ACTIVITIES, JSON.stringify(sampleActivities));
      return sampleActivities;
    } catch (error) {
      console.error('Error getting recent activities:', error);
      return [];
    }
  }

  // Settings Management
  async saveSettings(settings) {
    try {
      const currentSettings = await this.getSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      await AsyncStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(updatedSettings));
      return updatedSettings;
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  }

  async getSettings() {
    try {
      const settings = await AsyncStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
      if (settings) {
        return JSON.parse(settings);
      }
      
      // Default settings
      const defaultSettings = {
        voiceControlEnabled: true,
        autoPauseEnabled: false,
        voiceSensitivity: 'Medium',
        autoPauseSensitivity: 'Medium',
        units: 'Metric',
        speedThreshold: 1.0, // km/h for auto-pause
        locationAccuracy: 'high',
        backgroundTracking: true,
        shareWithStats: true,
      };
      
      await AsyncStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(defaultSettings));
      return defaultSettings;
    } catch (error) {
      console.error('Error getting settings:', error);
      return {};
    }
  }

  // User Preferences Management
  async saveUserPreferences(preferences) {
    try {
      const currentPrefs = await this.getUserPreferences();
      const updatedPrefs = { ...currentPrefs, ...preferences };
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(updatedPrefs));
      return updatedPrefs;
    } catch (error) {
      console.error('Error saving user preferences:', error);
      throw error;
    }
  }

  async getUserPreferences() {
    try {
      const preferences = await AsyncStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
      if (preferences) {
        return JSON.parse(preferences);
      }
      
      // Default preferences
      const defaultPrefs = {
        preferredMapType: 'standard',
        showSpeedInNotification: true,
        vibrationEnabled: true,
        soundEnabled: true,
        darkMode: false,
        measurementSystem: 'metric',
      };
      
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(defaultPrefs));
      return defaultPrefs;
    } catch (error) {
      console.error('Error getting user preferences:', error);
      return {};
    }
  }

  // Statistics
  async getRouteStatistics() {
    try {
      const routes = await this.getSavedRoutes();
      
      if (routes.length === 0) {
        return {
          totalRoutes: 0,
          totalDistance: 0,
          totalDuration: 0,
          averageSpeed: 0,
          longestRoute: 0,
          fastestSpeed: 0,
        };
      }

      let totalDistance = 0;
      let totalDuration = 0;
      let totalSpeed = 0;
      let longestRoute = 0;
      let fastestSpeed = 0;

      routes.forEach(route => {
        const distance = parseFloat(route.distance) || 0;
        const speed = parseFloat(route.averageSpeed) || 0;
        const maxSpeed = parseFloat(route.maxSpeed) || 0;
        
        totalDistance += distance;
        totalSpeed += speed;
        longestRoute = Math.max(longestRoute, distance);
        fastestSpeed = Math.max(fastestSpeed, maxSpeed);
        
        // Parse duration (assuming format like "46 min" or "1h 15min")
        let duration = 0;
        if (typeof route.duration === 'string') {
          const durationStr = route.duration.toLowerCase();
          const hours = durationStr.match(/(\d+)h/);
          const minutes = durationStr.match(/(\d+)\s*min/);
          
          if (hours) duration += parseInt(hours[1]) * 60;
          if (minutes) duration += parseInt(minutes[1]);
        } else if (typeof route.duration === 'number') {
          duration = route.duration / 60; // Convert seconds to minutes
        }
        
        totalDuration += duration;
      });

      return {
        totalRoutes: routes.length,
        totalDistance: totalDistance,
        totalDuration: totalDuration,
        averageSpeed: routes.length > 0 ? totalSpeed / routes.length : 0,
        longestRoute: longestRoute,
        fastestSpeed: fastestSpeed,
      };
    } catch (error) {
      console.error('Error getting route statistics:', error);
      return {
        totalRoutes: 0,
        totalDistance: 0,
        totalDuration: 0,
        averageSpeed: 0,
        longestRoute: 0,
        fastestSpeed: 0,
      };
    }
  }

  // Clear all data (for reset/logout)
  async clearAllData() {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.SAVED_ROUTES,
        STORAGE_KEYS.RECENT_ACTIVITIES,
        STORAGE_KEYS.APP_SETTINGS,
        STORAGE_KEYS.USER_PREFERENCES,
      ]);
    } catch (error) {
      console.error('Error clearing all data:', error);
      throw error;
    }
  }

  // Export data for backup
  async exportData() {
    try {
      const [routes, activities, settings, preferences] = await Promise.all([
        this.getSavedRoutes(),
        this.getRecentActivities(),
        this.getSettings(),
        this.getUserPreferences(),
      ]);

      return {
        routes,
        activities,
        settings,
        preferences,
        exportDate: new Date().toISOString(),
        version: '1.0.0',
      };
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  // Import data from backup
  async importData(data) {
    try {
      if (data.routes) {
        await AsyncStorage.setItem(STORAGE_KEYS.SAVED_ROUTES, JSON.stringify(data.routes));
      }
      if (data.activities) {
        await AsyncStorage.setItem(STORAGE_KEYS.RECENT_ACTIVITIES, JSON.stringify(data.activities));
      }
      if (data.settings) {
        await AsyncStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(data.settings));
      }
      if (data.preferences) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(data.preferences));
      }
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new StorageService();