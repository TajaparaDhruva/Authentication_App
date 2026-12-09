
import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";

import { router } from "expo-router";

import { addScan } from "./utils/scanHistory";

export default function QRScanner() {
  const [permission, requestPermission] = useCameraPermissions();

  const [scanned, setScanned] = useState(false);
  const [saving, setSaving] = useState(false);

  // Identify QR code type
  const getQRType = (data) => {
    if (/^(https?:\/\/|www\.)/i.test(data)) {
      return "Website URL";
    }

    if (/^mailto:/i.test(data) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data)) {
      return "Email";
    }

    if (/^tel:/i.test(data) || /^\+?[\d\s().-]{7,}$/.test(data)) {
      return "Phone Number";
    }

    return "Plain Text";
  };

  // Handle QR scan
  const handleBarcodeScanned = async ({ data }) => {
    if (scanned || saving) {
      return;
    }

    setScanned(true);
    setSaving(true);

    try {
      const scanData = {
        id: Date.now().toString(),
        content: data,
        type: getQRType(data),
        scannedAt: new Date().toISOString(),
      };

      const saved = await addScan(scanData);

      if (!saved) {
        throw new Error("Unable to save scan history.");
      }

      router.push({
        pathname: "/scan-details",
        params: {
          content: scanData.content,
          type: scanData.type,
          scannedAt: scanData.scannedAt,
        },
      });
    } catch (error) {
      setScanned(false);

      Alert.alert(
        "Scan Error",
        "Unable to save QR code information."
      );
    } finally {
      setSaving(false);
    }
  };

  // Permission loading
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  // Permission not granted
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>
          Camera Permission Required
        </Text>

        <Text style={styles.description}>
          Please allow camera access to scan QR codes.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Grant Camera Permission
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>
            Go Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>QR Code Scanner</Text>
      </View>

      <Text style={styles.description}>
        Place a QR code inside the camera frame to scan it.
      </Text>

      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          onBarcodeScanned={
            scanned ? undefined : handleBarcodeScanned
          }
        />

        <View style={styles.scanFrame} />

        {saving && (
          <View style={styles.savingBox}>
            <ActivityIndicator color="white" />

            <Text style={styles.savingText}>
              Saving QR information...
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.instruction}>
        Keep your QR code inside the scanning frame.
      </Text>

      {scanned && !saving && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => setScanned(false)}
        >
          <Text style={styles.buttonText}>
            Scan Again
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    padding: 20,
  },

  center: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 35,
    marginBottom: 20,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#111",
    marginLeft: 15,
  },

  description: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    marginBottom: 25,
  },

  cameraContainer: {
    height: 400,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },

  camera: {
    width: "100%",
    height: "100%",
  },

  scanFrame: {
    position: "absolute",
    width: 230,
    height: 230,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    borderRadius: 20,
  },

  instruction: {
    color: "#777",
    fontSize: 14,
    textAlign: "center",
    marginTop: 25,
  },

  savingBox: {
    position: "absolute",
    bottom: 20,
    backgroundColor: "#111",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  savingText: {
    color: "white",
    marginTop: 8,
  },

  button: {
    height: 55,
    backgroundColor: "#111",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    marginTop: 25,
  },

  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },

  backButton: {
    marginTop: 20,
  },

  backText: {
    color: "#111",
    fontSize: 16,
    fontWeight: "700",
  },
});
