import * as React from 'react';
import { View, Text } from 'react-native';
import { Button } from '@react-navigation/elements';

function HomeScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Home Screen</Text>
      <Button screen="BTScan">Go to Bluetooth Scan</Button>
    </View>
  );
}

export default HomeScreen