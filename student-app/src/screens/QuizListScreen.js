import { useEffect, useState } from "react";
import { View, Text, Pressable, FlatList } from "react-native";
import { db } from "../firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import Loading from "../components/Loading";

export default function QuizListScreen({ navigation }) {
  const [quizzes, setQuizzes] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, "quizzes"),
      where("isPublished", "==", true),
      orderBy("title", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setQuizzes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  if (!quizzes) return <Loading />;

  return (
    <View style={{ flex:1, padding:16 }}>
      <FlatList
        data={quizzes}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height:8 }} />}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate("QuizPlay", { quizId: item.id })}
            style={{ padding:16, borderWidth:1, borderColor:"#ddd", borderRadius:12 }}
          >
            <Text style={{ fontSize:16, fontWeight:"600" }}>{item.title}</Text>
            {item.description ? (
              <Text style={{ color:"#666", marginTop:4 }}>{item.description}</Text>
            ) : null}
          </Pressable>
        )}
      />
    </View>
  );
}
