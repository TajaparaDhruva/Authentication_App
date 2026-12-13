
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  FlatList,
  ActivityIndicator,
  Platform,
} from 'react-native';

import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function SafetySettings() {
  const [permission, setPermission] = useState(false);
  const [minutes, setMinutes] = useState('1');
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const result = await Notifications.getPermissionsAsync();
    setPermission(result.granted);
  };

  const scheduleReminder = async () => {
    if (!minutes.trim() || isNaN(minutes) || Number(minutes) <= 0) {
      Alert.alert('Invalid Time', 'Please enter valid minutes.');
      return;
    }

    try {
      setLoading(true);

      const result = await Notifications.requestPermissionsAsync();

      if (!result.granted) {
        setPermission(false);
        Alert.alert(
          'Permission Required',
          'Please allow notifications in your device settings.'
        );
        return;
      }

      setPermission(true);

      const seconds = Number(minutes) * 60;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Safety Reminder',
          body: 'Remember to share your travel plans with your trusted contacts.',
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: seconds,
        },
      });

      setReminders([
        ...reminders,
        {
          id: id,
          time: minutes,
        },
      ]);

      Alert.alert(
        'Success',
        `Your safety reminder is scheduled for ${minutes} minute(s).`
      );
    } catch (error) {
      Alert.alert('Error', 'Unable to schedule reminder.');
    } finally {
      setLoading(false);
    }
  };

  const cancelReminder = async id => {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);

      setReminders(
        reminders.filter(item => item.id !== id)
      );

      Alert.alert('Cancelled', 'Safety reminder cancelled.');
    } catch (error) {
      Alert.alert('Error', 'Unable to cancel reminder.');
    }
  };

  const renderReminder = ({ item }) => (
    <View style={styles.reminderCard}>
      <View style={styles.reminderInfo}>
        <Text style={styles.reminderTitle}>Safety Reminder</Text>

        <Text style={styles.reminderTime}>
          After {item.time} minute(s)
        </Text>
      </View>

      <TouchableOpacity
        onPress={() => cancelReminder(item.id)}
      >
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Safety Settings</Text>

      <Text style={styles.description}>
        Schedule reminders to help you stay safe.
      </Text>

      <View style={styles.statusCard}>
        <Text style={styles.cardTitle}>Notification Permission</Text>

        <Text
          style={[
            styles.status,
            { color: permission ? '#16A34A' : '#DC2626' },
          ]}
        >
          {permission ? 'Enabled' : 'Not Enabled'}
        </Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.cardTitle}>Schedule Safety Reminder</Text>

        <Text style={styles.label}>
          Reminder Time (Minutes)
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter minutes (e.g. 1)"
          keyboardType="numeric"
          value={minutes}
          onChangeText={setMinutes}
        />

        <Text style={styles.note}>
          You will receive a notification reminding you to share your travel plans.
        </Text>

        <TouchableOpacity
          style={styles.scheduleButton}
          onPress={scheduleReminder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Schedule Reminder
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        Scheduled Reminders ({reminders.length})
      </Text>

      <FlatList
        data={reminders}
        keyExtractor={item => item.id}
        renderItem={renderReminder}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No reminders scheduled yet.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 20,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  status: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#111827',
  },
  note: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 10,
    lineHeight: 20,
  },
  scheduleButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  reminderCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  reminderInfo: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  reminderTime: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 5,
  },
  cancelText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 14,
  },
});
