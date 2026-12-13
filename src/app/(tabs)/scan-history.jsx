
import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  TextInput,
} from "react-native";

import { useFocusEffect, router } from "expo-router";

import {
  getScanHistory,
  deleteScan,
  clearScanHistory,
} from "../../utils/scanHistory";

export default function ScanHistory() {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    setLoading(true);

    const savedHistory = await getScanHistory();

    setHistory(savedHistory);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const filteredHistory = history.filter((item) =>
    item.content.toLowerCase().includes(search.toLowerCase()) ||
    item.type.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id) => {
    Alert.alert(
      "Delete Scan",
      "Are you sure you want to delete this scan?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const updatedHistory = await deleteScan(id);
            setHistory(updatedHistory);
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    if (history.length === 0) return;

    Alert.alert(
      "Clear All History",
      "Are you sure you want to delete all scan records?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearScanHistory();
            setHistory([]);
          },
        },
      ]
    );
  };

  const openDetails = (item) => {
    router.push({
      pathname: "/scan-details",
      params: {
        content: item.content,
        type: item.type,
        scannedAt: item.scannedAt,
      },
    });
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardContent}
        onPress={() => openDetails(item)}
      >
        <Text style={styles.type}>{item.type}</Text>

        <Text style={styles.qrContent} numberOfLines={2}>
          {item.content}
        </Text>

        <Text style={styles.date}>
          {new Date(item.scannedAt).toLocaleString()}
        </Text>

        <Text style={styles.viewText}>View Details →</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(item.id)}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.headingRow}>
        <View>
          <Text style={styles.title}>Scan History</Text>
          <Text style={styles.subtitle}>
            Total scans: {history.length}
          </Text>
        </View>

        {history.length > 0 && (
          <TouchableOpacity onPress={handleClearAll}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search scanned QR codes..."
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />

      {loading ? (
        <Text style={styles.emptyText}>Loading history...</Text>
      ) : history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Scan History</Text>
          <Text style={styles.emptyText}>
            Your scanned QR codes will appear here.
          </Text>

          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => router.push("/(tabs)/qr-scanner")}
          >
            <Text style={styles.buttonText}>Start Scanning</Text>
          </TouchableOpacity>
        </View>
      ) : filteredHistory.length === 0 ? (
        <Text style={styles.emptyText}>
          No matching QR codes found.
        </Text>
      ) : (
        <FlatList
          data={filteredHistory}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
        />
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
  backButton: {
    marginTop: 35,
    marginBottom: 20,
  },
  backText: {
    color: "#111",
    fontSize: 16,
    fontWeight: "700",
  },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111",
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 5,
  },
  clearText: {
    color: "#DC2626",
    fontWeight: "700",
  },
  searchInput: {
    height: 52,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  list: {
    paddingBottom: 25,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 17,
    marginBottom: 15,
    elevation: 2,
  },
  cardContent: {
    flex: 1,
  },
  type: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111",
  },
  qrContent: {
    fontSize: 14,
    color: "#555",
    marginTop: 10,
    lineHeight: 21,
  },
  date: {
    fontSize: 12,
    color: "#888",
    marginTop: 12,
  },
  viewText: {
    color: "#111",
    fontWeight: "700",
    marginTop: 12,
  },
  deleteButton: {
    alignSelf: "flex-end",
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: "#FEE2E2",
    borderRadius: 8,
    marginTop: 12,
  },
  deleteText: {
    color: "#DC2626",
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#111",
  },
  emptyText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginTop: 12,
  },
  scanButton: {
    backgroundColor: "#111",
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 25,
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
  },
});
