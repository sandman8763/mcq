import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./src/auth/LoginScreen";
import QuizListScreen from "./src/screens/QuizListScreen";
import QuizPlayScreen from "./src/screens/QuizPlayScreen";
import ResultScreen from "./src/screens/ResultScreen";
import SignupScreen from "./src/screens/SignupScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: "MCQverse" }} />
        <Stack.Screen name="Signup" component={SignupScreen} options={{ title: "Sign Up" }} />
        <Stack.Screen name="QuizList" component={QuizListScreen} options={{ title: "Available Quizzes" }} />
        <Stack.Screen name="QuizPlay" component={QuizPlayScreen} options={{ title: "Quiz" }} />
        <Stack.Screen name="Result" component={ResultScreen} options={{ title: "Your Result" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
