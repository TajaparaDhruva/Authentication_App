
import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Share,
  ScrollView,
} from "react-native";

import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, router } from "expo-router";

export default function ScanDetails() {
  const { content, type, scannedAt } = useLocalSearchParams();

  const qrContent = Array.isArray(content)
    ? content[0]
    : content || "";

  const qrType = Array.isArray(type)
    ? type[0]
    : type || "Unknown";

  const scanDate = Array.isArray(scannedAt)
    ? scannedAt[0]
    : scannedAt || "";

  const formattedDate = scanDate
    ? new Date(scanDate).toLocaleString()
    : "Date unavailable";

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(qrContent);

      Alert.alert("Copied", "QR information copied successfully.");
    } catch (error) {
      Alert.alert("Error", "Unable to copy information.");
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: qrContent,
      });
    } catch (error) {
      Alert.alert("Error", "Unable to share information.");
    }
  };

  const handleScanAgain = () => {
  router.replace("/(tabs)/qr-scanner");
};

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Scan Result</Text>

      <Text style={styles.subtitle}>
        Your QR code has been scanned successfully.
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          QR Code Information
        </Text>

        <Text style={styles.label}>QR Code Type</Text>
        <Text style={styles.value}>{qrType}</Text>

        <Text style={styles.label}>Scanned Content</Text>

        <View style={styles.contentBox}>
          <Text style={styles.contentText}>
            {qrContent}
          </Text>
        </View>

        <Text style={styles.label}>Date and Time</Text>
        <Text style={styles.value}>{formattedDate}</Text>
      </View>

      <TouchableOpacity
        style={styles.copyButton}
        onPress={handleCopy}
      >
        <Text style={styles.buttonText}>Copy Information</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.shareButton}
        onPress={handleShare}
      >
        <Text style={styles.buttonText}>Share Information</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.scanButton}
        onPress={handleScanAgain}
      >
        <Text style={styles.buttonText}>Scan Again</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => router.replace("/(tabs)/scan-history")}
      >
        <Text style={styles.historyText}>View Scan History</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    padding: 22,
    paddingBottom: 35,
  },
  backText: {
    color: "#111",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 35,
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111",
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: "white",
    padding: 22,
    borderRadius: 18,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: "#888",
    marginTop: 18,
    marginBottom: 8,
  },
  value: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  contentBox: {
    backgroundColor: "#F5F5F5",
    padding: 15,
    borderRadius: 12,
  },
  contentText: {
    fontSize: 15,
    color: "#222",
    lineHeight: 23,
  },
  copyButton: {
    height: 55,
    backgroundColor: "#111",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },
  shareButton: {
    height: 55,
    backgroundColor: "#444",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
  },
  scanButton: {
    height: 55,
    backgroundColor: "#15803D",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
  },
  historyButton: {
    alignItems: "center",
    padding: 15,
    marginTop: 8,
  },
  historyText: {
    color: "#111",
    fontWeight: "700",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
});
