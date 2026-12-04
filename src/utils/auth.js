
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "registeredUser";
const SESSION_KEY = "loggedInUser";


export const signupUser = async (userData) => {
  const existingUser = await AsyncStorage.getItem(USER_KEY);

  if (existingUser) {
    const user = JSON.parse(existingUser);

    if (user.email === userData.email) {
      return { success: false, message: "Email already registered." };
    }
  }

  await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));

  return { success: true };
};


export const loginUser = async (email, password) => {
  const data = await AsyncStorage.getItem(USER_KEY);

  if (!data) {
    return { success: false, message: "Please signup first." };
  }

  const user = JSON.parse(data);

  if (user.email !== email || user.password !== password) {
    return { success: false, message: "Invalid email or password." };
  }

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user));

  return { success: true, user };
};


export const getLoggedInUser = async () => {
  const data = await AsyncStorage.getItem(SESSION_KEY);

  return data ? JSON.parse(data) : null;
};

// Logout
export const logoutUser = async () => {
  await AsyncStorage.removeItem(SESSION_KEY);
};
