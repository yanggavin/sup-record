import { Alert } from 'react-native';
import StorageService from './StorageService';

class VoiceControlService {
  constructor() {
    this.isListening = false;
    this.isEnabled = false;
    this.sensitivity = 'Medium';
    this.commandCallbacks = {};
    this.wakeWord = 'hey paddle';
  }

  async initialize() {
    try {
      const settings = await StorageService.getSettings();
      this.isEnabled = settings.voiceControlEnabled;
      this.sensitivity = settings.voiceSensitivity || 'Medium';
      return true;
    } catch (error) {
      console.error('Error initializing voice control:', error);
      return false;
    }
  }

  async setEnabled(enabled) {
    this.isEnabled = enabled;
    await StorageService.saveSettings({ voiceControlEnabled: enabled });
    if (!enabled && this.isListening) {
      this.stopListening();
    }
  }

  startListening() {
    if (!this.isEnabled) return false;
    this.isListening = true;
    console.log('Voice control listening...');
    return true;
  }

  stopListening() {
    this.isListening = false;
    console.log('Voice control stopped');
  }

  registerCommand(command, callback) {
    this.commandCallbacks[command.toLowerCase()] = callback;
  }

  simulateVoiceCommand(command) {
    if (!this.isEnabled) {
      Alert.alert('Voice Control Disabled', 'Please enable voice control in settings.');
      return;
    }
    this.executeCommand(command);
  }

  executeCommand(command) {
    const normalizedCommand = command.toLowerCase().trim();
    const commandMap = {
      'start': ['start', 'begin', 'go'],
      'pause': ['pause', 'stop', 'hold'],
      'resume': ['resume', 'continue'],
      'end': ['end', 'finish', 'done'],
      'status': ['status', 'info', 'stats'],
    };

    let matchedCommand = null;
    for (const [standardCommand, variations] of Object.entries(commandMap)) {
      if (variations.some(variation => normalizedCommand.includes(variation))) {
        matchedCommand = standardCommand;
        break;
      }
    }

    if (matchedCommand && this.commandCallbacks[matchedCommand]) {
      try {
        this.commandCallbacks[matchedCommand]();
        console.log('Executed command:', matchedCommand);
        return true;
      } catch (error) {
        console.error('Error executing command:', error);
        return false;
      }
    }
    return false;
  }

  getIsEnabled() { return this.isEnabled; }
  getIsListening() { return this.isListening; }
}

export default new VoiceControlService();