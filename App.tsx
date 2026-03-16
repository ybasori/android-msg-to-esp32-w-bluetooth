import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen/HomeScreen';
import BTScanScreen from './src/screens/BTScanScreen/BTScanScreen';
import BTConnectedScreen from './src/screens/BTConnectedScreen/BTConnectedScreen';
import { Provider } from 'react-redux';
import { store } from './src/redux';
import BleProvider from './src/providers/BleProvider/BleProvider';

const Stack = createNativeStackNavigator();

function RootStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="BTScan" component={BTScanScreen} />
      <Stack.Screen name="BTConnected" component={BTConnectedScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BleProvider>
        <NavigationContainer>
          <RootStack />
        </NavigationContainer>
      </BleProvider>
    </Provider>
  );
}
