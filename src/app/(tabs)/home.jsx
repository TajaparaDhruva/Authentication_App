import React, { useEffect, useState } from "react";
import {View,Text,TouchableOpacity,StyleSheet,Alert,ActivityIndicator,ScrollView,} from "react-native";

import * as LocalAuthentication from "expo-local-authentication";

import { router } from "expo-router";
import { getLoggedInUser, logoutUser } from "../utils/auth";

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnrolled, setBiometricEnrolled] = useState(false);
  const [biometricTypes, setBiometricTypes] = useState([]);
  const [securityLevel, setSecurityLevel] = useState("");
  const [biometricMessage, setBiometricMessage] = useState("");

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
      const hasHardware = await LocalAuthentication.hasHardwareAsync();

      setBiometricAvailable(hasHardware);

      if (!hasHardware) {
        setBiometricMessage(
          "Biometric hardware is not available on this device.",
        );
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      setBiometricEnrolled(isEnrolled);

      if (!isEnrolled) {
        setBiometricMessage(
          "Please enroll your fingerprint or face in device settings.",
        );
        return;
      }

      const types =
        await LocalAuthentication.supportedAuthenticationTypesAsync();

      setBiometricTypes(types);

      const level = await LocalAuthentication.getEnrolledLevelAsync();

      setSecurityLevel(level);

      setBiometricMessage("Biometric authentication is ready.");
    } catch (error) {
      setBiometricMessage("Unable to check biometric authentication.");
    }
  };

  useEffect(() => {
    checkUser();
    checkBiometricSupport();
  }, []);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logoutUser();
          router.replace("/login");
        },
      },
    ]);
  };

  const getBiometricNames = () => {
    return (
      biometricTypes
        .map((type) => {
          if (type === LocalAuthentication.AuthenticationType.FINGERPRINT) {
            return "Fingerprint";
          }

          if (
            type === LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
          ) {
            return "Face Recognition";
          }

          if (type === LocalAuthentication.AuthenticationType.IRIS) {
            return "Iris";
          }

          return null;
        })
        .filter(Boolean)
        .join(", ") || "Not available"
    );
  };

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
        <Text style={styles.welcome}>Welcome Back!</Text>

        <Text style={styles.name}>{user.name}</Text>

        <Text style={styles.label}>Your Email Address</Text>

        <Text style={styles.email}>{user.email}</Text>

        <Text style={styles.message}>
          You have successfully logged in to your account.
        </Text>
      </View>

      <View style={styles.biometricCard}>
        <Text style={styles.sectionTitle}>Biometric Authentication</Text>

        <Text style={styles.info}>
          Hardware Available: {biometricAvailable ? "Yes" : "No"}
        </Text>

        <Text style={styles.info}>
          Biometric Enrolled: {biometricEnrolled ? "Yes" : "No"}
        </Text>

        <Text style={styles.info}>Supported Types: {getBiometricNames()}</Text>

        <Text style={styles.info}>
          Security Level: {securityLevel || "Not available"}
        </Text>

        <Text
          style={[
            styles.biometricMessage,
            {
              color:
                biometricAvailable && biometricEnrolled ? "#15803D" : "#DC2626",
            },
          ]}
        >
          {biometricMessage}
        </Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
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
    justifyContent: "center",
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
    marginBottom: 5,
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

  button: {
    width: "100%",
    height: 55,
    backgroundColor: "#111",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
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
