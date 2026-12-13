
import AsyncStorage from "@react-native-async-storage/async-storage";

const HISTORY_KEY = "qrScanHistory";

export const getScanHistory = async () => {
  try {
    const history = await AsyncStorage.getItem(HISTORY_KEY);

    return history ? JSON.parse(history) : [];
  } catch (error) {
    return [];
  }
};

export const addScan = async (scanData) => {
  try {
    const history = await getScanHistory();

    const updatedHistory = [scanData, ...history];

    await AsyncStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(updatedHistory)
    );

    return true;
  } catch (error) {
    return false;
  }
};

export const deleteScan = async (id) => {
  try {
    const history = await getScanHistory();

    const updatedHistory = history.filter(
      (item) => item.id !== id
    );

    await AsyncStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(updatedHistory)
    );

    return updatedHistory;
  } catch (error) {
    return [];
  }
};

export const clearScanHistory = async () => {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
    return true;
  } catch (error) {
    return false;
  }
};
