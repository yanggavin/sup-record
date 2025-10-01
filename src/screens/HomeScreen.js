import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Button from '../components/Button';
import ActivityCard from '../components/ActivityCard';
import { Colors, FontSizes, Spacing, BorderRadius } from '../constants/theme';
import StorageService from '../services/StorageService';

const HomeScreen = ({ navigation }) => {
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchActivities = async () => {
        const activities = await StorageService.getRecentActivities();
        if (isActive) {
          setRecentActivities(activities);
        }
      };

      fetchActivities();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const handleStartNewRoute = () => {
    setLoading(true);
    
    // Simulate checking permissions and starting tracking
    setTimeout(() => {
      setLoading(false);
      navigation.navigate('LiveTracking');
    }, 1000);
  };

  const handleActivityPress = (activity) => {
    navigation.navigate('RouteSummary', { activity });
  };

  const handleSettingsPress = () => {
    navigation.navigate('Settings');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.backgroundLight} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.title}>Paddle Tracker</Text>
        <Button
          onPress={handleSettingsPress}
          variant="outline"
          size="small"
          style={styles.settingsButton}
          icon={<Ionicons name="settings-outline" size={20} color={Colors.primary} />}
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Start New Route Button */}
        <Button
          title="Start New Route"
          onPress={handleStartNewRoute}
          loading={loading}
          size="large"
          style={styles.startButton}
          icon={!loading && <Ionicons name="play" size={20} color={Colors.white} style={{ marginRight: 8 }} />}
        />

        {/* Recent Activities Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
          
          {recentActivities.length > 0 ? (
            <View style={styles.activitiesList}>
              {recentActivities.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  onPress={() => handleActivityPress(activity)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="water-outline" size={48} color={Colors.lightGray} />
              <Text style={styles.emptyText}>No activities yet</Text>
              <Text style={styles.emptySubtext}>Start your first paddling session!</Text>
            </View>
          )}
        </View>
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: `${Colors.lightGray}30`,
  },
  headerSpacer: {
    width: 40,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.black,
    textAlign: 'center',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    padding: 0,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  startButton: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSizes['2xl'],
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: Spacing.md,
  },
  activitiesList: {
    gap: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.gray,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: FontSizes.sm,
    color: Colors.lightGray,
    marginTop: Spacing.xs,
  },
});

export default HomeScreen;
