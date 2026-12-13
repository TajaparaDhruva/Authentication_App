
import React, { useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Share,
} from 'react-native';

import * as Location from 'expo-location';

export default function MyLocation() {
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = async () => {
    try {
      setLoading(true);

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow location permission to access your current location.'
        );
        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const latitude = currentLocation.coords.latitude;
      const longitude = currentLocation.coords.longitude;

      setLocation({
        latitude,
        longitude,
      });

      const addressResult = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (addressResult.length > 0) {
        const place = addressResult[0];

        const formattedAddress = [
          place.name,
          place.street,
          place.district,
          place.city,
          place.region,
          place.postalCode,
          place.country,
        ]
          .filter(Boolean)
          .filter((value, index, array) => array.indexOf(value) === index)
          .join(', ');

        setAddress(formattedAddress || 'Address not available');
      } else {
        setAddress('Address not available');
      }
    } catch (error) {
      Alert.alert('Location Error', 'Unable to get your current location.');
    } finally {
      setLoading(false);
    }
  };

  const shareLocation = async () => {
    if (!location) {
      Alert.alert('No Location', 'Please get your current location first.');
      return;
    }

    try {
      const message =
        `My Current Location:\n` +
        `Latitude: ${location.latitude}\n` +
        `Longitude: ${location.longitude}\n` +
        `Address: ${address}\n\n` +
        `Google Maps: https://www.google.com/maps?q=${location.latitude},${location.longitude}`;

      await Share.share({
        message,
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share your location.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Location</Text>

      <Text style={styles.description}>
        View your current location and share it with trusted people.
      </Text>

      <View style={styles.locationCard}>
        <Text style={styles.cardTitle}>Current Location</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : location ? (
          <>
            <Text style={styles.label}>Latitude</Text>
            <Text style={styles.value}>
              {location.latitude}
            </Text>

            <Text style={styles.label}>Longitude</Text>
            <Text style={styles.value}>
              {location.longitude}
            </Text>

            <Text style={styles.label}>Address</Text>
            <Text style={styles.address}>
              {address}
            </Text>
          </>
        ) : (
          <Text style={styles.emptyText}>
            Your location has not been fetched yet.
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={styles.locationButton}
        onPress={getCurrentLocation}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Getting Location...' : 'Get Current Location'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.shareButton,
          !location && styles.disabledButton,
        ]}
        onPress={shareLocation}
        disabled={!location || loading}
      >
        <Text style={styles.buttonText}>
          Share My Location
        </Text>
      </TouchableOpacity>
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
    marginBottom: 25,
  },
  locationCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    elevation: 3,
    marginBottom: 25,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 12,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 5,
  },
  address: {
    fontSize: 15,
    color: '#1F2937',
    marginTop: 5,
    lineHeight: 22,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 14,
  },
  locationButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  shareButton: {
    backgroundColor: '#16A34A',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
