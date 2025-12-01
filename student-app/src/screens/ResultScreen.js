import { View, Text, Pressable } from "react-native";

export default function ResultScreen({ route, navigation }) {
  const { score, total } = route.params || { score: 0, total: 0 };
  const pct = total ? Math.round((score / total) * 100) : 0;

  return (
    <View style={{ flex:1, alignItems:"center", justifyContent:"center", padding:20, gap:16 }}>
      <Text style={{ fontSize:22, fontWeight:"800" }}>Your Result</Text>
      <Text style={{ fontSize:18 }}>Score: {score} / {total}</Text>
      <Text style={{ fontSize:16, color:"#666" }}>{pct}%</Text>

      <Pressable
        onPress={() => navigation.replace("QuizList")}
        style={{ backgroundColor:"#4f46e5", padding:12, borderRadius:10, marginTop:10 }}
      >
        <Text style={{ color:"#fff", fontWeight:"700" }}>Back to Quizzes</Text>
      </Pressable>
    </View>
  );
}
