
import React, {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import * as LocalAuthentication from "expo-local-authentication";

import { router, useFocusEffect } from "expo-router";

import {
  getLoggedInUser,
  logoutUser,
} from "../utils/auth";

import { getScanHistory } from "../utils/scanHistory";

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

  // QR scan information
  const [scanHistory, setScanHistory] = useState([]);
  const [scanLoading, setScanLoading] = useState(true);

  // Check logged-in user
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

  // Check biometric support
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

      setBiometricMessage(
        "Biometric authentication is ready."
      );
    } catch (error) {
      setBiometricMessage(
        "Unable to check biometric authentication."
      );
    }
  };

  // Load QR scan history
  const loadScanHistory = async () => {
    try {
      setScanLoading(true);

      const history = await getScanHistory();

      setScanHistory(history);
    } catch (error) {
      setScanHistory([]);
    } finally {
      setScanLoading(false);
    }
  };

  // Refresh scan information whenever Home gets focus
  useFocusEffect(
    useCallback(() => {
      loadScanHistory();

      return () => {
        setIsUnlocked(false);
      };
    }, [])
  );

  useEffect(() => {
    checkUser();
    checkBiometricSupport();
  }, []);

  // Get biometric names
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

  // Unlock confidential data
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
            "Face ID requires native iOS configuration and is not supported in Expo Go. You can test biometric authentication on Android."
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

  // Lock confidential data
  const handleLock = () => {
    setIsUnlocked(false);

    Alert.alert(
      "Data Locked",
      "Your confidential information is hidden again."
    );
  };

  // Logout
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

  if (loading || !user) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  // Last scanned QR code
  const lastScan = scanHistory.length > 0
    ? scanHistory[0]
    : null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* User Information */}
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
          You have successfully logged in to your account.
        </Text>
      </View>

      {/* Biometric Information */}
      <View style={styles.biometricCard}>
        <Text style={styles.sectionTitle}>
          Biometric Authentication
        </Text>

        <Text style={styles.info}>
          Hardware: {biometricAvailable ? "Available" : "Not Available"}
        </Text>

        <Text style={styles.info}>
          Enrollment: {biometricEnrolled ? "Enrolled" : "Not Enrolled"}
        </Text>

        <Text style={styles.info}>
          Supported: {getBiometricNames()}
        </Text>

        <Text style={styles.info}>
          Security Level: {securityLevel || "Unknown"}
        </Text>

        <Text
          style={[
            styles.biometricMessage,
            {
              color: biometricEnrolled
                ? "#15803D"
                : "#DC2626",
            },
          ]}
        >
          {biometricMessage}
        </Text>
      </View>

      {/* Confidential Data */}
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
            <Text style={styles.lockIcon}>🔒</Text>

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

      {/* QR Scanner Section */}
      <View style={styles.qrCard}>
        <Text style={styles.sectionTitle}>
          QR Code Scanner
        </Text>

        <Text style={styles.qrDescription}>
          Scan QR codes and manage your scanned information.
        </Text>

        <View style={styles.countBox}>
          <Text style={styles.countNumber}>
            {scanLoading ? "..." : scanHistory.length}
          </Text>

          <Text style={styles.countLabel}>
            Total QR Codes Scanned
          </Text>
        </View>

        {/* Last Scanned Information */}
        <Text style={styles.lastScanTitle}>
          Last Scanned QR Code
        </Text>

        {scanLoading ? (
          <ActivityIndicator color="#111" />
        ) : lastScan ? (
          <View style={styles.lastScanBox}>
            <Text style={styles.lastScanType}>
              {lastScan.type}
            </Text>

            <Text
              style={styles.lastScanContent}
              numberOfLines={2}
            >
              {lastScan.content}
            </Text>

            <Text style={styles.lastScanDate}>
              {new Date(lastScan.scannedAt).toLocaleString()}
            </Text>
          </View>
        ) : (
          <View style={styles.lastScanBox}>
            <Text style={styles.emptyText}>
              No QR codes scanned yet.
            </Text>
          </View>
        )}

        {/* QR Navigation Buttons */}
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => router.push("/(tabs)/qr-scanner")}
        >
          <Text style={styles.buttonText}>
            Scan QR Code
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => router.push("/(tabs)/scan-history")}
        >
          <Text style={styles.historyButtonText}>
            View Scan History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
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
    paddingBottom: 35,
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

  biometricCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    marginTop: 20,
    gap: 12,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#111",
  },

  info: {
    fontSize: 14,
    color: "#444",
  },

  biometricMessage: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 5,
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

  // QR Scanner Styles
  qrCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    marginTop: 20,
    elevation: 3,
  },

  qrDescription: {
    fontSize: 14,
    color: "#777",
    marginTop: 8,
    lineHeight: 21,
  },

  countBox: {
    backgroundColor: "#F5F5F5",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },

  countNumber: {
    fontSize: 35,
    fontWeight: "800",
    color: "#111",
  },

  countLabel: {
    fontSize: 13,
    color: "#777",
    marginTop: 5,
  },

  lastScanTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111",
    marginTop: 22,
    marginBottom: 10,
  },

  lastScanBox: {
    backgroundColor: "#F5F5F5",
    padding: 15,
    borderRadius: 12,
  },

  lastScanType: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111",
  },

  lastScanContent: {
    fontSize: 14,
    color: "#555",
    marginTop: 8,
    lineHeight: 21,
  },

  lastScanDate: {
    fontSize: 12,
    color: "#888",
    marginTop: 10,
  },

  emptyText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
  },

  scanButton: {
    height: 55,
    backgroundColor: "#111",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  historyButton: {
    height: 55,
    backgroundColor: "#E5E5E5",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },

  historyButtonText: {
    color: "#111",
    fontSize: 16,
    fontWeight: "700",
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
