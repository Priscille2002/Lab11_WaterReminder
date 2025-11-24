import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function HomeScreen() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [reminderScheduled, setReminderScheduled] = useState(false);
  const [notificationId, setNotificationId] = useState<string | null>(null);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionGranted(status === 'granted');
  };

  const requestPermission = async () => {
    if (Platform.OS === 'ios' && !Device.isDevice) {
      Alert.alert(
        'iOS Simulator Notice',
        'Notifications do not work in iOS Simulator or Expo Go on iOS. They will work on:\n\n✓ Android with Expo Go\n✓ iOS with a development build',
        [{ text: 'OK' }]
      );
    }

    const { status } = await Notifications.requestPermissionsAsync();
    
    if (status === 'granted') {
      setPermissionGranted(true);
      Alert.alert('Success! ✓', 'Notification permission granted!\n\nNote: On iOS with Expo Go, you can test the UI but notifications won\'t actually fire. They work on Android.');
    } else {
      Alert.alert('Permission Denied', 'Please enable notifications in your device settings.');
    }
  };

  const scheduleWaterReminder = async () => {
    try {
      // Cancel any existing notification
      if (notificationId) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
      }

      // Schedule notification for 3 minutes (180 seconds)
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "💧 Time to Drink Water!",
          body: "Stay hydrated! It's time for a glass of water.",
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          data: { type: 'water-reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 180,
          repeats: false,
        },
      });

      setNotificationId(id);
      setReminderScheduled(true);
      
      if (Platform.OS === 'ios' && !Device.isDevice) {
        Alert.alert(
          'Reminder Scheduled! ✓',
          'The UI is working correctly!\n\nNote: On iOS with Expo Go, the notification won\'t actually appear after 3 minutes. To see real notifications:\n\n✓ Test on Android with Expo Go\n✓ Or create an iOS development build',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Reminder Set! ⏰', 'You will be notified in 3 minutes to drink water.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule reminder: ' + (error as Error).message);
    }
  };

  const cancelReminder = async () => {
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      setReminderScheduled(false);
      setNotificationId(null);
      Alert.alert('Cancelled ✓', 'Water reminder has been cancelled.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.emoji}>💧</Text>
        <Text style={styles.title}>Water Reminder</Text>
        <Text style={styles.subtitle}>Stay hydrated throughout the day</Text>
      </View>

      {Platform.OS === 'ios' && !Device.isDevice && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⚠️ iOS Expo Go Limitation: Notifications won't fire, but you can test the UI
          </Text>
        </View>
      )}

      <View style={styles.content}>
        {!permissionGranted ? (
          <View style={styles.section}>
            <Text style={styles.emoji}>🔔</Text>
            <Text style={styles.permissionText}>
              We need your permission to send you water reminders
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={requestPermission}
            >
              <Text style={styles.buttonText}>Enable Notifications</Text>
            </TouchableOpacity>
            
            <Text style={styles.infoNote}>
              Tap the button above to grant permission
            </Text>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.emoji}>✅</Text>
            <Text style={styles.statusText}>
              Notifications Enabled
            </Text>

            {!reminderScheduled ? (
              <>
                <Text style={styles.infoText}>
                  Schedule a reminder to drink water in 3 minutes
                </Text>
                <TouchableOpacity
                  style={[styles.button, styles.primaryButton]}
                  onPress={scheduleWaterReminder}
                >
                  <Text style={styles.buttonText}>💧 Schedule Reminder</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.activeBox}>
                  <Text style={styles.activeText}>
                    ⏰ Reminder Active
                  </Text>
                  <Text style={styles.activeSubtext}>
                    You'll be notified in 3 minutes
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={cancelReminder}
                >
                  <Text style={styles.buttonText}>Cancel Reminder</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          💡 Tip: Drink 8 glasses of water daily
        </Text>
        <Text style={styles.footerSubtext}>
          {Platform.OS === 'android' ? '✓ Works in Expo Go' : 'ℹ️ iOS needs development build for notifications'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  warningBanner: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE69C',
  },
  warningText: {
    fontSize: 12,
    color: '#856404',
    textAlign: 'center',
  },
  emoji: {
    fontSize: 64,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginTop: 8,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  section: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  permissionText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#333',
    marginTop: 24,
    marginBottom: 24,
  },
  statusText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4CAF50',
    marginTop: 16,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  infoNote: {
    fontSize: 12,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
  activeBox: {
    backgroundColor: '#E3F2FD',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    width: '100%',
  },
  activeText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#1976D2',
    fontWeight: '700',
  },
  activeSubtext: {
    fontSize: 14,
    textAlign: 'center',
    color: '#1976D2',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 220,
    alignItems: 'center',
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  cancelButton: {
    backgroundColor: '#f44336',
    shadowColor: '#f44336',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});