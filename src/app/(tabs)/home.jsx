
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Share,
} from "react-native";
import * as LocalAuthentication from "expo-local-authentication";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";

import {
  getLoggedInUser,
  logoutUser,
} from "../../utils/auth";

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnrolled, setBiometricEnrolled] = useState(false);
  const [biometricTypes, setBiometricTypes] = useState([]);
  const [securityLevel, setSecurityLevel] = useState("");
  const [biometricMessage, setBiometricMessage] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [contactCount, setContactCount] = useState(0);
  const [sosLoading, setSosLoading] = useState(false);

  const checkUser = async () => {
    try {
      const loggedInUser = await getLoggedInUser();

      if (loggedInUser) {
        setUser(loggedInUser);
      } else {
        router.replace("/login");
      }
    } catch (error) {
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  };

  const checkBiometricSupport = async () => {
    try {
      const hasHardware =
        await LocalAuthentication.hasHardwareAsync();

      setBiometricAvailable(hasHardware);

      if (!hasHardware) {
        setBiometricMessage(
          "Biometric hardware is not available on this device."
        );
        return;
      }

      const isEnrolled =
        await LocalAuthentication.isEnrolledAsync();

      setBiometricEnrolled(isEnrolled);

      if (!isEnrolled) {
        setBiometricMessage(
          "Please enroll your fingerprint or face in device settings."
        );
        return;
      }

      const types =
        await LocalAuthentication.supportedAuthenticationTypesAsync();

      setBiometricTypes(types);

      const level =
        await LocalAuthentication.getEnrolledLevelAsync();

      setSecurityLevel(level);

      setBiometricMessage("Biometric authentication is ready.");
    } catch (error) {
      setBiometricMessage(
        "Unable to check biometric authentication."
      );
    }
  };

  const loadEmergencyContacts = async () => {
    try {
      const savedContacts = await AsyncStorage.getItem("emergencyContacts");
      const contacts = savedContacts
        ? JSON.parse(savedContacts)
        : [];

      setContactCount(contacts.length);
    } catch (error) {
      console.log("Unable to load emergency contacts:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadEmergencyContacts();

      return () => {
        setIsUnlocked(false);
      };
    }, [])
  );

  useEffect(() => {
    checkUser();
    checkBiometricSupport();
  }, []);

  const getBiometricNames = () => {
    return biometricTypes
      .map((type) => {
        if (
          type ===
          LocalAuthentication.AuthenticationType.FINGERPRINT
        ) {
          return "Fingerprint";
        }

        if (
          type ===
          LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
        ) {
          return "Face Recognition";
        }

        if (
          type ===
          LocalAuthentication.AuthenticationType.IRIS
        ) {
          return "Iris";
        }

        return null;
      })
      .filter(Boolean)
      .join(", ") || "Not available";
  };

  const handleUnlock = async () => {
    if (!biometricAvailable) {
      Alert.alert(
        "Unavailable",
        "Biometric hardware is not available on this device."
      );
      return;
    }

    if (!biometricEnrolled) {
      Alert.alert(
        "Biometric Not Enrolled",
        "Please register your fingerprint or face in device settings."
      );
      return;
    }

    try {
      setAuthenticating(true);

      const result =
        await LocalAuthentication.authenticateAsync({
          promptMessage: "Unlock your confidential data",
          cancelLabel: "Cancel",
          disableDeviceFallback: false,
        });

      if (result.success) {
        setIsUnlocked(true);

        Alert.alert(
          "Success",
          "Your confidential data is now unlocked."
        );
      } else {
        setIsUnlocked(false);

        if (
          result.error === "user_cancel" ||
          result.error === "system_cancel" ||
          result.error === "app_cancel"
        ) {
          Alert.alert(
            "Cancelled",
            "Authentication was cancelled. Your data remains locked."
          );
        } else if (
          result.error === "missing_usage_description"
        ) {
          Alert.alert(
            "Face ID Permission Missing",
            "iOS requires the Face ID usage description in the native app. Face ID is not supported in Expo Go. You can test biometric authentication on Android."
          );
        } else {
          Alert.alert(
            "Authentication Failed",
            `Error: ${result.error}\nYour data remains locked.`
          );
        }
      }
    } catch (error) {
      setIsUnlocked(false);

      Alert.alert(
        "Authentication Error",
        "Unable to complete biometric authentication."
      );
    } finally {
      setAuthenticating(false);
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);

    Alert.alert(
      "Data Locked",
      "Your confidential information is hidden again."
    );
  };

  const handleSOS = async () => {
    try {
      setSosLoading(true);

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is needed to prepare your SOS message."
        );
        return;
      }

      const location =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;

      let address = "Address unavailable";

      try {
        const result = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (result.length > 0) {
          const place = result[0];

          address = [
            place.name,
            place.street,
            place.city,
            place.region,
            place.postalCode,
            place.country,
          ]
            .filter(Boolean)
            .join(", ");
        }
      } catch (error) {
        console.log("Address lookup failed:", error);
      }

      const message =
        `EMERGENCY! I need help. Please check on me.\n\n` +
        `My current location: ${address}\n` +
        `Latitude: ${latitude}\n` +
        `Longitude: ${longitude}\n\n` +
        `Google Maps: https://www.google.com/maps?q=${latitude},${longitude}`;

      await Share.share({
        message: message,
      });
    } catch (error) {
      Alert.alert(
        "SOS Error",
        "Unable to get your current location. Please try again."
      );
    } finally {
      setSosLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            setIsUnlocked(false);
            await logoutUser();
            router.replace("/login");
          },
        },
      ]
    );
  };

  const safetyReady = contactCount > 0;

  if (loading || !user) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <Text style={styles.welcome}>
          Welcome Back!
        </Text>

        <Text style={styles.name}>
          {user.name}
        </Text>

        <Text style={styles.label}>
          Your Email Address
        </Text>

        <Text style={styles.email}>
          {user.email}
        </Text>

        <Text style={styles.message}>
          Your personal safety companion is ready.
        </Text>
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.sectionTitle}>
          Current Safety Status
        </Text>

        <View style={styles.statusRow}>
          <Text style={styles.statusIcon}>
            {safetyReady ? "✓" : "!"}
          </Text>

          <View style={styles.statusInfo}>
            <Text style={styles.statusHeading}>
              {safetyReady ? "Contacts Added" : "Setup Required"}
            </Text>

            <Text style={styles.statusDescription}>
              {safetyReady
                ? `${contactCount} emergency contact(s) saved`
                : "Add emergency contacts to prepare for emergencies."}
            </Text>
          </View>
        </View>

        <Text style={styles.securityText}>
          Biometric Security:{" "}
          {biometricAvailable && biometricEnrolled
            ? "Ready"
            : "Not Configured"}
        </Text>
      </View>

      <View style={styles.quickCard}>
        <Text style={styles.sectionTitle}>
          Quick SOS
        </Text>

        <Text style={styles.quickDescription}>
          Get your current location and prepare an emergency
          message to share with someone you trust.
        </Text>

        <TouchableOpacity
          style={styles.sosButton}
          onPress={handleSOS}
          disabled={sosLoading}
        >
          {sosLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>
              SOS - Share Emergency Location
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.featuresCard}>
        <Text style={styles.sectionTitle}>
          Safety Features
        </Text>

        <TouchableOpacity
          style={styles.featureButton}
          onPress={() => router.push("/emergency-contacts")}
        >
          <View style={styles.featureIcon}>
            <Text style={styles.featureEmoji}>👥</Text>
          </View>

          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>
              Emergency Contacts
            </Text>

            <Text style={styles.featureDescription}>
              Manage your trusted contacts
            </Text>
          </View>

          <Text style={styles.featureCount}>
            {contactCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.featureButton}
          onPress={() => router.push("/my-location")}
        >
          <View style={styles.featureIcon}>
            <Text style={styles.featureEmoji}>📍</Text>
          </View>

          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>
              My Location
            </Text>

            <Text style={styles.featureDescription}>
              View and share your current location
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.featureButton}
          onPress={() => router.push("/safety-settings")}
        >
          <View style={styles.featureIcon}>
            <Text style={styles.featureEmoji}>🔔</Text>
          </View>

          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>
              Safety Settings
            </Text>

            <Text style={styles.featureDescription}>
              Manage safety reminder notifications
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dataCard}>
        <View style={styles.dataHeader}>
          <Text style={styles.sectionTitle}>
            My Confidential Data
          </Text>

          <Text
            style={[
              styles.status,
              {
                color: isUnlocked ? "#15803D" : "#DC2626",
              },
            ]}
          >
            {isUnlocked ? "UNLOCKED" : "LOCKED"}
          </Text>
        </View>

        {!isUnlocked ? (
          <View style={styles.lockedBox}>
            <Text style={styles.lockIcon}>
              🔒
            </Text>

            <Text style={styles.lockedTitle}>
              Your Data is Protected
            </Text>

            <Text style={styles.lockedMessage}>
              Authenticate using your fingerprint or face
              to view your confidential information.
            </Text>
          </View>
        ) : (
          <View style={styles.detailsBox}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>
                Account Number
              </Text>

              <Text style={styles.detailValue}>
                1234 5678 9012
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>
                Account Balance
              </Text>

              <Text style={styles.detailValue}>
                ₹2,50,00,000.00
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>
                Registered Mobile Number
              </Text>

              <Text style={styles.detailValue}>
                +91 98765 43210
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>
                Personal Notes
              </Text>

              <Text style={styles.detailValue}>
                This is my private personal information.
              </Text>
            </View>
          </View>
        )}

        {!isUnlocked ? (
          <TouchableOpacity
            style={styles.unlockButton}
            onPress={handleUnlock}
            disabled={authenticating}
          >
            {authenticating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>
                🔓 Unlock My Data
              </Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.lockButton}
            onPress={handleLock}
          >
            <Text style={styles.buttonText}>
              🔒 Lock My Data
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.buttonText}>
          Logout
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  scrollContent: {
    flexGrow: 1,
    padding: 22,
  },

  card: {
    backgroundColor: "white",
    padding: 25,
    borderRadius: 22,
    alignItems: "center",
    elevation: 4,
  },

  welcome: {
    fontSize: 20,
    color: "#777",
  },

  name: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111",
    marginTop: 10,
  },

  label: {
    fontSize: 14,
    color: "#888",
    marginTop: 30,
  },

  email: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111",
    marginTop: 8,
  },

  message: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    marginVertical: 25,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#111",
  },

  statusCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    marginTop: 20,
    elevation: 3,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
  },

  statusIcon: {
    fontSize: 25,
    fontWeight: "800",
    color: "#15803D",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 30,
  },

  statusInfo: {
    flex: 1,
    marginLeft: 12,
  },

  statusHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },

  statusDescription: {
    fontSize: 13,
    color: "#777",
    marginTop: 4,
  },

  securityText: {
    fontSize: 13,
    color: "#555",
    marginTop: 18,
    fontWeight: "600",
  },

  quickCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    marginTop: 20,
    elevation: 3,
  },

  quickDescription: {
    fontSize: 13,
    color: "#777",
    lineHeight: 20,
    marginTop: 10,
  },

  sosButton: {
    height: 55,
    backgroundColor: "#DC2626",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
    paddingHorizontal: 10,
  },

  featuresCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    marginTop: 20,
    elevation: 3,
  },

  featureButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  featureIcon: {
    width: 45,
    height: 45,
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  featureEmoji: {
    fontSize: 22,
  },

  featureInfo: {
    flex: 1,
    marginLeft: 12,
  },

  featureTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111",
  },

  featureDescription: {
    fontSize: 12,
    color: "#777",
    marginTop: 4,
  },

  featureCount: {
    fontSize: 16,
    fontWeight: "800",
    color: "#15803D",
  },

  arrow: {
    fontSize: 28,
    color: "#777",
  },

  dataCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    marginTop: 20,
    elevation: 3,
  },

  dataHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  status: {
    fontSize: 12,
    fontWeight: "800",
  },

  lockedBox: {
    backgroundColor: "#F5F5F5",
    padding: 25,
    borderRadius: 12,
    alignItems: "center",
  },

  lockIcon: {
    fontSize: 40,
  },

  lockedTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#111",
    marginTop: 12,
  },

  lockedMessage: {
    fontSize: 13,
    color: "#777",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 21,
  },

  detailsBox: {
    backgroundColor: "#F5F5F5",
    padding: 15,
    borderRadius: 12,
  },

  detailItem: {
    marginBottom: 18,
  },

  detailLabel: {
    fontSize: 13,
    color: "#888",
    marginBottom: 6,
  },

  detailValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },

  unlockButton: {
    height: 55,
    backgroundColor: "#111",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  lockButton: {
    height: 55,
    backgroundColor: "#DC2626",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  logoutButton: {
    height: 55,
    backgroundColor: "#444",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },

  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
});
