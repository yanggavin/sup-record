import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors, FontSizes, Spacing, BorderRadius } from '../constants/theme';
import StorageService from '../services/StorageService';

const SettingsScreen = ({ navigation }) => {
  const [settings, setSettings] = useState({
    voiceControlEnabled: true,
    autoPauseEnabled: false,
    voiceSensitivity: 'Medium',
    autoPauseSensitivity: 'Medium',
    units: 'Metric',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const storedSettings = await StorageService.getSettings();
    setSettings(storedSettings);
  };

  const saveSettings = async (newSettings) => {
    try {
      const updated = await StorageService.saveSettings(newSettings);
      setSettings(updated);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const handleToggle = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  const showSensitivityOptions = (type) => {
    const options = ['Low', 'Medium', 'High'];
    const currentValue = type === 'voice' ? settings.voiceSensitivity : settings.autoPauseSensitivity;
    
    Alert.alert(
      'Select Sensitivity',
      '',
      [
        ...options.map(option => ({
          text: option,
          onPress: () => {
            const key = type === 'voice' ? 'voiceSensitivity' : 'autoPauseSensitivity';
            handleToggle(key, option);
          },
          style: option === currentValue ? 'default' : 'cancel'
        })),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const showUnitsOptions = () => {
    const options = ['Metric', 'Imperial'];
    
    Alert.alert(
      'Select Units',
      '',
      [
        ...options.map(option => ({
          text: option,
          onPress: () => handleToggle('units', option),
          style: option === settings.units ? 'default' : 'cancel'
        })),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const SettingItem = ({ title, subtitle, value, onPress, hasToggle = false, toggleValue, onToggle }) => (
    <TouchableOpacity 
      style={styles.settingItem} 
      onPress={onPress}
      disabled={hasToggle}
      activeOpacity={hasToggle ? 1 : 0.7}
    >
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      
      {hasToggle ? (
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: Colors.lightGray, true: `${Colors.primary}80` }}
          thumbColor={toggleValue ? Colors.primary : Colors.white}
        />
      ) : (
        <View style={styles.settingValue}>
          <Text style={styles.valueText}>{value}</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.lightGray} />
        </View>
      )}
    </TouchableOpacity>
  );

  const SectionHeader = ({ title }) => (
    <Text style={styles.sectionHeader}>{title}</Text>
  );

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
        <Text style={styles.title}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Voice Control Section */}
        <SectionHeader title="VOICE CONTROL" />
        <View style={styles.section}>
          <SettingItem
            title="Enable Voice Control"
            subtitle="Control the app with voice commands."
            hasToggle
            toggleValue={settings.voiceControlEnabled}
            onToggle={(value) => handleToggle('voiceControlEnabled', value)}
          />
          <SettingItem
            title="Sensitivity"
            subtitle="Adjust command recognition sensitivity."
            value={settings.voiceSensitivity}
            onPress={() => showSensitivityOptions('voice')}
          />
        </View>

        {/* Auto-Pause Section */}
        <SectionHeader title="AUTO-PAUSE" />
        <View style={styles.section}>
          <SettingItem
            title="Enable Auto-Pause"
            subtitle="Pause tracking when you stop."
            hasToggle
            toggleValue={settings.autoPauseEnabled}
            onToggle={(value) => handleToggle('autoPauseEnabled', value)}
          />
          <SettingItem
            title="Sensitivity"
            subtitle="Adjust detection sensitivity."
            value={settings.autoPauseSensitivity}
            onPress={() => showSensitivityOptions('autoPause')}
          />
        </View>

        {/* Units Section */}
        <SectionHeader title="UNITS" />
        <View style={styles.section}>
          <SettingItem
            title="Measurement"
            subtitle="Set distance and speed units."
            value={settings.units}
            onPress={showUnitsOptions}
          />
        </View>

        {/* App Info Section */}
        <SectionHeader title="APP INFO" />
        <View style={styles.section}>
          <SettingItem
            title="Privacy Policy"
            subtitle=""
            value=""
            onPress={() => Alert.alert('Privacy Policy', 'Privacy policy content would be shown here.')}
          />
          <SettingItem
            title="Terms of Service"
            subtitle=""
            value=""
            onPress={() => Alert.alert('Terms of Service', 'Terms of service content would be shown here.')}
          />
          <SettingItem
            title="App Version"
            subtitle=""
            value="1.0.0"
            onPress={() => {}}
          />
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
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.black,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  sectionHeader: {
    fontSize: FontSizes.sm,
    fontWeight: 'bold',
    color: Colors.primary,
    letterSpacing: 1,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.lightGray + '30',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FontSizes.base,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.gray,
  },
  settingValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    fontSize: FontSizes.base,
    color: Colors.gray,
    marginRight: Spacing.xs,
  },
});

export default SettingsScreen;
