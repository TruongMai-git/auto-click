import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { FloatingMenuScreen } from "../screens/FloatingMenu/FloatingMenuScreen";
import { HomeScreen } from "../screens/Home/HomeScreen";
import { SaveScriptScreen } from "../screens/SaveScript/SaveScriptScreen";
import { RootStackParamList } from "../types/navigation";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "AutoClicker" }} />
        <Stack.Screen name="FloatingMenu" component={FloatingMenuScreen} options={{ title: "Floating Menu" }} />
        <Stack.Screen name="SaveScript" component={SaveScriptScreen} options={{ title: "Save Script" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
