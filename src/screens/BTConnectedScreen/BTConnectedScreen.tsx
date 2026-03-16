import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux';
import { useEffect, useState } from 'react';
import {
  BluetoothDevice,
  useBle,
} from '../../providers/BleProvider/BleProvider';
import { useNavigation } from '@react-navigation/native';
import base64 from 'react-native-base64';
import { setDeviceId } from '../../redux/slices/btData.slice';

const BTConnectedScreen = () => {
  const [oneTime, setOneTime] = useState(true);
  const btDataDeviceId = useSelector(
    (state: RootState) => state.btData.idDevice,
  );

  const { state, setState, ESP32_SERVICE_UUID, ESP32_WRITE_UUID } = useBle();
  const navigation = useNavigation();
  const dispatch = useDispatch();

  // ✅ DISCONNECT FUNCTION
  const disconnectDevice = async () => {
    
      dispatch(setDeviceId(null))
    if (!state?.connectedDevice?.id || !state?.manager) return;

    try {
      console.log('🔌 Disconnecting...');
      await state.manager.cancelDeviceConnection(state.connectedDevice.id);
      setState?.(s => ({
        ...s,
        connectedDevice: null,
        devices: s.devices.filter(d => d.id !== state.connectedDevice?.id),
      }));
      Alert.alert('✅ Disconnected');
      navigation.navigate("BTScan")
    } catch (error: any) {
      console.error('Disconnect error:', error);
      Alert.alert('Disconnect failed', error.message);
      navigation.navigate("BTScan")
    }
  };

  const sendMessage = async (message: string) => {
      if (!state?.connectedDevice) {
        Alert.alert('No device connected');
        return;
      }
  
      try {
        const base64Data = base64.encode(message);
        console.log(`📤 "${message}" → ${base64Data}`);
        
        await state?.connectedDevice.writeCharacteristicWithResponseForService(
          ESP32_SERVICE_UUID,
          ESP32_WRITE_UUID,
          base64Data
        );
        console.log('✅ Sent!');
      } catch (error: any) {
        Alert.alert('Send failed', error.message);
      }
    };

  useEffect(() => {
    if (!btDataDeviceId) {
      navigation.navigate('BTScan');
    } else {
      if (oneTime) {
        setOneTime(false);
        state
          ?.manager!.connectToDevice(btDataDeviceId)
          .then(device => {
            device
              .discoverAllServicesAndCharacteristics()
              .then(() => {
                setState?.(s => ({
                  ...s,
                  connectedDevice: device as BluetoothDevice,
                }));
                Alert.alert('✅ Connected!');
              })
              .catch(error => {
                Alert.alert('❌ Connect failed', error.message);
              });
          })
          .catch(error => {
            Alert.alert('❌ Connect failed', error.message);
          });
      }
    }
  }, [btDataDeviceId, navigation, oneTime, setState, state?.manager]);
  return <>
  
        {/* ✅ PROMINENT DISCONNECT BUTTON */}
        {state?.connectedDevice && (
          <View style={styles.disconnectSection}>
            <TouchableOpacity 
              style={[styles.disconnectButton, styles.buttonDanger]}
              onPress={disconnectDevice}
              activeOpacity={0.7}
            >
              <Text style={styles.disconnectButtonText}>🔌 DISCONNECT</Text>
            </TouchableOpacity>
          </View>
        )}
  
        {/* Connected Device Panel */}
        {state?.connectedDevice && (
          <View style={styles.connectedPanel}>
            <View style={styles.connectedHeader}>
              <Text style={styles.connectedTitle}>✅ Connected</Text>
              <Text style={styles.connectedName}>{state.connectedDevice.name}</Text>
            </View>
            
            <View style={styles.commandButtons}>
              <TouchableOpacity 
                style={styles.cmdButton} 
                onPress={() => sendMessage(JSON.stringify({type:'message', data:'Hello ESP32'}))}
              >
                <Text style={styles.cmdButtonText}>📱 Hello</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.cmdButton} 
                onPress={() => sendMessage(JSON.stringify({type:'io', data:'LED ON'}))}
              >
                <Text style={styles.cmdButtonText}>💡 ON</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.cmdButton} 
                onPress={() => sendMessage(JSON.stringify({type:'io', data:'LED OFF'}))}
              >
                <Text style={styles.cmdButtonText}>💡 OFF</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
  </>;
};


const styles = StyleSheet.create({
  
  // ✅ DISCONNECT BUTTON STYLES
  disconnectSection: {
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  disconnectButton: {
    backgroundColor: '#f44336',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonDanger: {
    borderWidth: 2,
    borderColor: '#d32f2f',
  },
  disconnectButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  
  connectedPanel: {
    backgroundColor: '#e8f5e8',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  connectedHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  connectedTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  connectedName: {
    fontSize: 16,
    color: '#4caf50',
    marginTop: 5,
  },
  commandButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  cmdButton: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    margin: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  cmdButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
  },
});

export default BTConnectedScreen;
