import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db, serverTimestamp } from "../firebase";
import { doc, setDoc } from "firebase/firestore";

export default function SignupScreen({ navigation }) {
  // form state
  const [name, setName] = useState("");
  const [className, setClassName] = useState(""); // optional
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // errors
  const [errName, setErrName] = useState("");
  const [errEmail, setErrEmail] = useState("");
  const [errMobile, setErrMobile] = useState("");
  const [errPassword, setErrPassword] = useState("");

  // validators
  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const isValidMobile = (v) => /^[0-9]{10,15}$/.test(v); // digits only, 10–15 digits
  const isValidPassword = (v) => v.length >= 6;

  // live validation as user types
  useEffect(() => {
    if (!name.trim()) setErrName("Name is required.");
    else setErrName("");

    if (!email.trim()) setErrEmail("Email is required.");
    else if (!isValidEmail(email)) setErrEmail("Enter a valid email address.");
    else setErrEmail("");

    if (!mobile.trim()) setErrMobile("Mobile number is required.");
    else if (!isValidMobile(mobile))
      setErrMobile("Enter 10–15 digits (numbers only).");
    else setErrMobile("");

    if (!password) setErrPassword("Password is required.");
    else if (!isValidPassword(password))
      setErrPassword("Minimum 6 characters.");
    else setErrPassword("");
  }, [name, email, mobile, password]);

  // button enabled only when all required fields valid
  const canSubmit = useMemo(() => {
    return (
      !errName &&
      !errEmail &&
      !errMobile &&
      !errPassword &&
      name.trim() &&
      email.trim() &&
      mobile.trim() &&
      password
    );
  }, [
    errName,
    errEmail,
    errMobile,
    errPassword,
    name,
    email,
    mobile,
    password,
  ]);

  const handleSignup = async () => {
  if (!canSubmit) {
    Alert.alert(
      "Please fix the errors",
      "Make sure all required fields are valid."
    );
    return;
  }

  try {
    setLoading(true);

    // Step 1: Create the Auth user
    const cred = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    // Step 2: 🔄 Refresh ID token to ensure Firestore sees an authenticated user
    await cred.user.getIdToken(true);
    await new Promise((res) => setTimeout(res, 500)); // small delay

    // Step 3: ✅ Now create Firestore user document
    const ref = doc(db, "users", cred.user.uid);
    await setDoc(ref, {
      name: name.trim(),
      class: className.trim() || null,
      email: email.trim(),
      mobile: mobile.trim(),
      status: "pending",
      role: "student",
      createdAt: serverTimestamp(),
    });

    Alert.alert(
      "Account Created",
      "Your account is pending admin approval. You can log in once approved.",
      [{ text: "OK", onPress: () => navigation.replace("Login") }]
    );
  } catch (e) {
    let msg = e.message;
    if (e.code === "auth/email-already-in-use") {
      msg = "This email is already in use. Try logging in instead.";
    } else if (e.code === "auth/invalid-email") {
      msg = "That email address is invalid.";
    } else if (e.code === "auth/weak-password") {
      msg = "Password is too weak. Use at least 6 characters.";
    } else if (
      e.code === "permission-denied" ||
      msg.includes("Missing or insufficient permissions")
    ) {
      msg =
        "Signup succeeded, but we couldn’t save your details. Please restart the app and log in again.";
    }
    Alert.alert("Signup Error", msg);
  } finally {
    setLoading(false);
  }
};


  // input helpers
  const onChangeMobile = (v) => {
    // keep digits only
    const digits = v.replace(/\D/g, "");
    setMobile(digits);
  };

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        padding: 20,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <Text
        style={{
          fontSize: 26,
          fontWeight: "800",
          marginBottom: 20,
          textAlign: "center",
        }}
      >
        Create Your MCQverse Account
      </Text>

      {/* Name (required) */}
      <TextInput
        placeholder="Full Name *"
        value={name}
        onChangeText={setName}
        style={styles.input(errName)}
      />
      {errName ? <Text style={styles.error}>{errName}</Text> : null}

      {/* Class (optional) */}
      <TextInput
        placeholder="Class (e.g., 8th, 10th) — optional"
        value={className}
        onChangeText={setClassName}
        style={styles.input()}
      />

      {/* Email (required) */}
      <TextInput
        placeholder="Email *"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        style={styles.input(errEmail)}
      />
      {errEmail ? <Text style={styles.error}>{errEmail}</Text> : null}

      {/* Mobile (required) */}
      <TextInput
        placeholder="Mobile Number *"
        keyboardType="phone-pad"
        value={mobile}
        onChangeText={onChangeMobile}
        maxLength={15}
        style={styles.input(errMobile)}
      />
      {errMobile ? <Text style={styles.error}>{errMobile}</Text> : null}

      {/* Password (required) */}
      <TextInput
        placeholder="Password *"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input(errPassword)}
      />
      {errPassword ? <Text style={styles.error}>{errPassword}</Text> : null}

      <View style={{ height: 12 }} />

      <TouchableOpacity
        disabled={!canSubmit || loading}
        onPress={handleSignup}
        style={{
          backgroundColor: !canSubmit
            ? "#a5b4fc" // lighter indigo when disabled
            : "#4f46e5", // main indigo
          paddingVertical: 14,
          borderRadius: 8,
          alignItems: "center",
          opacity: loading ? 0.7 : 1,
        }}
      >
        <Text style={{ color: "white", fontWeight: "600", fontSize: 16 }}>
          {loading ? "Creating..." : "Create Account"}
        </Text>
      </TouchableOpacity>

      <Text
        onPress={() => navigation.replace("Login")}
        style={{ textAlign: "center", marginTop: 16, color: "#4f46e5" }}
      >
        Already have an account? Log in
      </Text>
    </ScrollView>
  );
}

const styles = {
  input: (hasError) => ({
    borderWidth: 1,
    borderColor: hasError ? "#ef4444" : "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  }),
  error: {
    color: "#ef4444",
    fontSize: 12,
    marginBottom: 8,
  },
};
