import { View, ActivityIndicator } from "react-native";
export default function Loading() {
  return (
    <View style={{ flex:1, alignItems:"center", justifyContent:"center" }}>
      <ActivityIndicator />
    </View>
  );
}
