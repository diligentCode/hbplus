import { View, Text } from "react-native";
import { Link } from "expo-router";

export default function AdminDashboard() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Admin Dashboard</Text>
      <Link href="/">Back to Login</Link>
    </View>
  );
}
