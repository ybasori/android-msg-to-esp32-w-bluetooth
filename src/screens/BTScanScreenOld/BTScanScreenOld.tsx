import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  Alert,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { BleManager, Device } from 'react-native-ble-plx';
import Base64 from 'react-native-base64';
import { useNavigation } from '@react-navigation/native';

const ESP32_SERVICE_UUID = '6E400001-B5A3-F393-E0A9-E50E24DCCA9E';
const ESP32_WRITE_UUID = '6E400002-B5A3-F393-E0A9-E50E24DCCA9E';

interface BluetoothDevice extends Device {
  name?: string;
}

const ESP32Bluetooth: React.FC = () => {
  const [state, setState] = useState({
    devices: [] as BluetoothDevice[],
    connectedDevice: null as BluetoothDevice | null,
    scanning: false,
    bleState: 'unknown' as string,
    manager: null as BleManager | null,
  });
  const scanTimeout = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const manager = new BleManager();
    setState(s => ({ ...s, manager }));

    const sub = manager.onStateChange(bleState => {
      setState(s => ({ ...s, bleState }));
    }, true);

    return () => {
      sub.remove();
      manager.destroy();
    };
  }, []);

  const sendMessage = async (message: string) => {
    if (!state.connectedDevice) {
      Alert.alert('No device connected');
      return;
    }

    try {
      const base64Data = Base64.encode(message);
      console.log(`📤 "${message}" → ${base64Data}`);
      
      await state.connectedDevice.writeCharacteristicWithResponseForService(
        ESP32_SERVICE_UUID,
        ESP32_WRITE_UUID,
        base64Data
      );
      console.log('✅ Sent!');
    } catch (error: any) {
      Alert.alert('Send failed', error.message);
    }
  };

  const scanDevices = useCallback(async () => {
    if (!state.manager || state.bleState !== 'PoweredOn') {
      Alert.alert('Bluetooth Off');
      return;
    }
    
    setState(s => ({ ...s, scanning: true, devices: [] }));
    
    await state.manager.startDeviceScan(null, null, (error, device) => {
      if (error || !device?.name) return;
      setState(s => {
        if (!s.devices.find(d => d.id === device.id)) {
          return { ...s, devices: [...s.devices, device as BluetoothDevice] };
        }
        return s;
      });
    });
    
    if (scanTimeout.current) clearTimeout(scanTimeout.current);
    scanTimeout.current = setTimeout(async () => {
      state.manager?.stopDeviceScan();
      setState(s => ({ ...s, scanning: false }));
    }, 5000);
  }, [state]);

  const connectDevice = async (deviceId: string) => {
    try {
      const device = await state.manager!.connectToDevice(deviceId);
      await device.discoverAllServicesAndCharacteristics();
      setState(s => ({ ...s, connectedDevice: device as BluetoothDevice }));
      Alert.alert('✅ Connected!');
    } catch (error: any) {
      Alert.alert('❌ Connect failed', error.message);
    }
  };

  // ✅ DISCONNECT FUNCTION
  const disconnectDevice = async () => {
    if (!state.connectedDevice?.id || !state.manager) return;
    
    try {
      console.log('🔌 Disconnecting...');
      await state.manager.cancelDeviceConnection(state.connectedDevice.id);
      setState(s => ({ 
        ...s, 
        connectedDevice: null,
        devices: s.devices.filter(d => d.id !== state.connectedDevice?.id)
      }));
      Alert.alert('✅ Disconnected');
    } catch (error: any) {
      console.error('Disconnect error:', error);
      Alert.alert('Disconnect failed', error.message);
    }
  };

  const renderDevice = ({ item }: { item: BluetoothDevice }) => (
    <View style={styles.deviceRow}>
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{item.name}</Text>
        <Text style={styles.deviceId}>{item.id.slice(-8)}</Text>
      </View>
      <Button title="Connect" onPress={() => connectDevice(item.id)} />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Status Header */}
      <View style={styles.header}>
        <Text style={styles.status}>
          BLE: {state.bleState} | {state.scanning ? '🔍 Scanning...' : ''}
        </Text>
        
        <TouchableOpacity 
          style={styles.scanButton}
          onPress={scanDevices}
          disabled={state.scanning}
        >
          <Text style={styles.scanButtonText}>
            {state.scanning ? 'Scanning...' : '🔍 Scan'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ✅ PROMINENT DISCONNECT BUTTON */}
      {state.connectedDevice && (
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
      {state.connectedDevice && (
        <View style={styles.connectedPanel}>
          <View style={styles.connectedHeader}>
            <Text style={styles.connectedTitle}>✅ Connected</Text>
            <Text style={styles.connectedName}>{state.connectedDevice.name}</Text>
          </View>
          
          <View style={styles.commandButtons}>
            <TouchableOpacity 
              style={styles.cmdButton} 
              onPress={() => sendMessage('Hello ESP32')}
            >
              <Text style={styles.cmdButtonText}>📱 Hello</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.cmdButton} 
              onPress={() => sendMessage('LED ON')}
            >
              <Text style={styles.cmdButtonText}>💡 ON</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.cmdButton} 
              onPress={() => sendMessage('LED OFF')}
            >
              <Text style={styles.cmdButtonText}>💡 OFF</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Devices List */}
      <FlatList
        data={state.devices}
        renderItem={renderDevice}
        keyExtractor={item => item.id}
        style={styles.deviceList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  scanButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 120,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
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
  deviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginVertical: 4,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
  },
  deviceId: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  deviceList: {
    flex: 1,
  },
});

export default ESP32Bluetooth;