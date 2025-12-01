import { useEffect, useState, useRef } from "react";
import { View, Text, Image, Pressable, FlatList, Alert } from "react-native";
import { db } from "../firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { Audio } from "expo-av";
import Loading from "../components/Loading";

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function QuizPlayScreen({ route, navigation }) {
  const { quizId } = route.params;
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const soundRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const qsnap = await getDocs(query(collection(db, "quizzes", quizId, "questions"), orderBy("createdAt", "asc")));
        const qList = [];
        for (const qdoc of qsnap.docs) {
          const qd = qdoc.data();
          const csnap = await getDocs(collection(db, "quizzes", quizId, "questions", qdoc.id, "choices"));
          const choices = csnap.docs.map(d => d.data()); // {text, isCorrect}
          qList.push({
            id: qdoc.id,
            text: qd.text,
            audioUrl: qd.audioUrl || null,
            imageUrl: qd.imageUrl || null,
            choices: shuffle(choices),
          });
        }
        setQuestions(qList);
      } catch (e) {
        Alert.alert("Error", e.message);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      if (soundRef.current) soundRef.current.unloadAsync();
    };
  }, [quizId]);

  const playAudio = async (url) => {
    try {
      if (!url) return;
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      const { sound } = await Audio.Sound.createAsync({ uri: url });
      soundRef.current = sound;
      await sound.playAsync();
    } catch (e) {
      Alert.alert("Audio error", e.message);
    }
  };

  if (loading) return <Loading />;
  const q = questions[current];
  if (!q) return <View style={{ flex:1, alignItems:"center", justifyContent:"center" }}><Text>No questions.</Text></View>;

  const submit = () => {
    if (selected == null) return;
    const isCorrect = q.choices[selected]?.isCorrect;
    const newScore = isCorrect ? score + 1 : score;

    const next = current + 1;
    if (next >= questions.length) {
      navigation.replace("Result", { total: questions.length, score: newScore });
    } else {
      setScore(newScore);
      setCurrent(next);
      setSelected(null);
      if (soundRef.current) soundRef.current.stopAsync();
    }
  };

  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text style={{ fontSize:16, color:"#666" }}>
        Question {current + 1} / {questions.length}
      </Text>
      <Text style={{ fontSize:20, fontWeight:"700" }}>{q.text}</Text>

      {q.imageUrl ? (
        <Image
          source={{ uri: q.imageUrl }}
          style={{ width: "100%", height: 200, borderRadius:12, borderWidth:1, borderColor:"#ddd", marginTop:8 }}
          resizeMode="cover"
        />
      ) : null}

      {q.audioUrl ? (
        <Pressable
          onPress={() => playAudio(q.audioUrl)}
          style={{ backgroundColor:"#eef2ff", padding:12, borderRadius:10, alignSelf:"flex-start", marginTop:8 }}
        >
          <Text style={{ color:"#4338ca", fontWeight:"600" }}>▶️ Play Audio</Text>
        </Pressable>
      ) : null}

      <FlatList
        data={q.choices}
        style={{ marginTop: 12 }}
        keyExtractor={(_, idx) => String(idx)}
        ItemSeparatorComponent={() => <View style={{ height:8 }} />}
        renderItem={({ item, index }) => {
          const active = selected === index;
          return (
            <Pressable
              onPress={() => setSelected(index)}
              style={{
                padding:16,
                borderRadius:12,
                borderWidth:1,
                borderColor: active ? "#4f46e5" : "#ddd",
                backgroundColor: active ? "#eef2ff" : "#fff",
              }}
            >
              <Text style={{ fontWeight:"600" }}>{item.text}</Text>
            </Pressable>
          );
        }}
      />

      <Pressable
        onPress={submit}
        style={{
          backgroundColor:"#4f46e5",
          padding:16,
          borderRadius:12,
          alignItems:"center",
          marginTop:"auto",
        }}
      >
        <Text style={{ color:"#fff", fontWeight:"700" }}>
          {current + 1 === questions.length ? "Finish" : "Next"}
        </Text>
      </Pressable>
    </View>
  );
}
