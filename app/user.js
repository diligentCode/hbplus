import { View, Text } from "react-native";
import { Link } from "expo-router";

export default function UserDashboard() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>User Dashboard</Text>
      <Link href="/">Back to Login</Link>
    </View>
  );
}
