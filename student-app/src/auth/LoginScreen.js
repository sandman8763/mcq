import { useState } from "react";
import { View, Text, TextInput, Button, Alert } from "react-native";
import { auth } from "../firebase";
import { gateApproval } from "../utils/gateApproval";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);

  const go = async (fn) => {
    if (!email || !pass) return;
    setLoading(true);
    try {
      const cred = await fn(auth, email.trim(), pass);
      const res = await gateApproval(cred.user);
      if (!res.ok) {
        Alert.alert(
          res.status === "blocked" ? "Blocked" : "Pending Approval",
          res.status === "blocked"
            ? "Your account is blocked. Contact admin."
            : "Your account is pending admin approval."
        );
        return;
      }
      navigation.replace("QuizList");
    } catch (e) {
      Alert.alert("Auth Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex:1, padding:20, justifyContent:"center", gap:12 }}>
      <Text style={{ fontSize:26, fontWeight:"800", marginBottom:12 }}>Welcome to MCQverse</Text>
      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth:1, borderColor:"#ccc", borderRadius:8, padding:10 }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={pass}
        onChangeText={setPass}
        style={{ borderWidth:1, borderColor:"#ccc", borderRadius:8, padding:10 }}
      />
      <Button title={loading ? "Please wait..." : "Login"} onPress={() => go(signInWithEmailAndPassword)} />
      <View style={{ height:8 }} />
      <Button title="Create new account" onPress={() => navigation.navigate("Signup")} />
      <Text style={{ fontSize:12, color:"#666", marginTop:12 }}>
        After signup, your account must be approved by the admin before you can access quizzes.
      </Text>
    </View>
  );
}
