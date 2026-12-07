
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator,} from "react-native";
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

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const loggedInUser = await getLoggedInUser();

    if (loggedInUser) {
      setUser(loggedInUser);
    } else {
      router.replace("/login");
    }

    setLoading(false);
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

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.welcome}>Welcome Back!</Text>

        <Text style={styles.name}>{user.name}</Text>

        <Text style={styles.label}>Your Email Address</Text>

        <Text style={styles.email}>{user.email}</Text>

        <Text style={styles.message}>
          You have successfully logged in to your account.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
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

  button: {
    width: "100%",
    height: 55,
    backgroundColor: "#111",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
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
