
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import * as Contacts from "expo-contacts/legacy";
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'emergencyContacts';

export default function EmergencyContacts() {
  const [deviceContacts, setDeviceContacts] = useState([]);
  const [savedContacts, setSavedContacts] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSavedContacts();
  }, []);

  const loadSavedContacts = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);

      if (data) {
        setSavedContacts(JSON.parse(data));
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to load saved contacts.');
    }
  };


const loadDeviceContacts = async () => {
  try {
    setLoading(true);

    // Request contact permission
    const permission = await Contacts.requestPermissionsAsync();

    console.log("Contact Permission:", permission);

    if (permission.status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow Contacts access from iPhone Settings > Expo Go > Contacts."
      );
      return;
    }

    // Get contacts from phone
    const result = await Contacts.getContactsAsync({
      fields: [
        Contacts.Fields.Name,
        Contacts.Fields.PhoneNumbers,
      ],
      pageSize: 1000,
    });

    console.log("Contacts Result:", result);

    // Filter contacts having phone numbers
    const contacts = result.data
      .filter(contact =>
        contact.name &&
        contact.phoneNumbers &&
        contact.phoneNumbers.length > 0
      )
      .map(contact => ({
        id: contact.id,
        name: contact.name,
        phoneNumber: contact.phoneNumbers[0].number,
      }));

    setDeviceContacts(contacts);

    if (contacts.length === 0) {
      Alert.alert(
        "No Contacts Found",
        "No contacts with phone numbers were found."
      );
    }

  } catch (error) {
    console.log("CONTACT ERROR:", error);

    Alert.alert(
      "Contact Error",
      error.message || "Unable to access device contacts."
    );

  } finally {
    setLoading(false);
  }
};


  const toggleContact = contact => {
    const alreadySelected = selectedContacts.some(
      item => item.id === contact.id
    );

    if (alreadySelected) {
      setSelectedContacts(
        selectedContacts.filter(item => item.id !== contact.id)
      );
    } else {
      setSelectedContacts([...selectedContacts, contact]);
    }
  };

  const saveEmergencyContacts = async () => {
    if (selectedContacts.length === 0) {
      Alert.alert('Select Contacts', 'Please select at least one contact.');
      return;
    }

    try {
      const updatedContacts = [...savedContacts];

      selectedContacts.forEach(contact => {
        const alreadySaved = updatedContacts.some(
          item => item.id === contact.id
        );

        if (!alreadySaved) {
          updatedContacts.push(contact);
        }
      });

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedContacts)
      );

      setSavedContacts(updatedContacts);
      setSelectedContacts([]);

      Alert.alert('Success', 'Emergency contacts saved successfully.');
    } catch (error) {
      Alert.alert('Error', 'Unable to save emergency contacts.');
    }
  };

  const removeContact = contactId => {
    Alert.alert(
      'Remove Contact',
      'Are you sure you want to remove this emergency contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedContacts = savedContacts.filter(
                item => item.id !== contactId
              );

              await AsyncStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedContacts)
              );

              setSavedContacts(updatedContacts);
            } catch (error) {
              Alert.alert('Error', 'Unable to remove contact.');
            }
          },
        },
      ]
    );
  };

  const renderDeviceContact = ({ item }) => {
    const isSelected = selectedContacts.some(
      contact => contact.id === item.id
    );

    return (
      <TouchableOpacity
        style={styles.contactCard}
        onPress={() => toggleContact(item)}
      >
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.phoneNumber}>{item.phoneNumber}</Text>
        </View>

        <Text style={styles.selectText}>
          {isSelected ? '✓ Selected' : '+ Select'}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSavedContact = ({ item }) => (
    <View style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.name}</Text>
        <Text style={styles.phoneNumber}>{item.phoneNumber}</Text>
      </View>

      <TouchableOpacity onPress={() => removeContact(item.id)}>
        <Text style={styles.removeText}>Remove</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={deviceContacts}
      keyExtractor={item => item.id}
      renderItem={renderDeviceContact}
      ListHeaderComponent={
        <View>
          <Text style={styles.title}>Emergency Contacts</Text>

          <Text style={styles.description}>
            Select trusted people who can help you during an emergency.
          </Text>

          <Text style={styles.sectionTitle}>
            Saved Contacts ({savedContacts.length})
          </Text>

          {savedContacts.length === 0 ? (
            <Text style={styles.emptyText}>
              No emergency contacts saved yet.
            </Text>
          ) : (
            savedContacts.map(contact => (
              <View key={contact.id}>
                {renderSavedContact({ item: contact })}
              </View>
            ))
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>
            Select From Phone Contacts
          </Text>

          <TouchableOpacity
            style={styles.loadButton}
            onPress={loadDeviceContacts}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Load Phone Contacts
              </Text>
            )}
          </TouchableOpacity>

          {deviceContacts.length === 0 && !loading && (
            <Text style={styles.emptyText}>
              Tap the button to load your phone contacts.
            </Text>
          )}

          {selectedContacts.length > 0 && (
            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveEmergencyContacts}
            >
              <Text style={styles.buttonText}>
                Save {selectedContacts.length} Selected Contact(s)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      }
      ListEmptyComponent={null}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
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
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    marginTop: 10,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  phoneNumber: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
  },
  selectText: {
    color: '#2563EB',
    fontWeight: '600',
  },
  removeText: {
    color: '#DC2626',
    fontWeight: '600',
  },
  loadButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  saveButton: {
    backgroundColor: '#16A34A',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  emptyText: {
    color: '#6B7280',
    marginBottom: 15,
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#D1D5DB',
    marginVertical: 20,
  },
});
