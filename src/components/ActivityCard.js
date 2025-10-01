import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius } from '../constants/theme';

const ActivityCard = ({ 
  activity, 
  onPress 
}) => {
  const getIconName = (type) => {
    switch (type?.toLowerCase()) {
      case 'kayaking':
        return 'boat-outline';
      case 'canoeing':
        return 'boat-outline';
      case 'paddleboarding':
      case 'sup':
        return 'person-outline';
      default:
        return 'water-outline';
    }
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons 
          name={getIconName(activity.type)} 
          size={24} 
          color={Colors.primary} 
        />
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title}>{activity.type || 'Paddling'}</Text>
        <Text style={styles.subtitle}>{activity.location || 'Unknown Location'}</Text>
        {activity.date && (
          <Text style={styles.date}>{activity.date}</Text>
        )}
      </View>
      
      <View style={styles.stats}>
        <Text style={styles.distance}>{activity.distance || '0.0'} km</Text>
        {activity.duration && (
          <Text style={styles.duration}>{activity.duration}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    marginVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
    shadowColor: Colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    backgroundColor: `${Colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: FontSizes.sm,
    color: Colors.gray,
    marginBottom: 2,
  },
  date: {
    fontSize: FontSizes.xs,
    color: Colors.lightGray,
  },
  stats: {
    alignItems: 'flex-end',
  },
  distance: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.black,
  },
  duration: {
    fontSize: FontSizes.sm,
    color: Colors.gray,
    marginTop: 2,
  },
});

export default ActivityCard;