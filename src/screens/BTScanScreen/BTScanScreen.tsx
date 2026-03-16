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
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { setDeviceId } from '../../redux/slices/btData.slice';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../redux';
import { useBle } from '../../providers/BleProvider/BleProvider';


interface BluetoothDevice extends Device {
  name: string | null;
}

const ESP32Bluetooth: React.FC = () => {
    const navigation  = useNavigation();
    const btDataDeviceId = useSelector((state:RootState)=>state.btData.idDevice);
    const dispatch:AppDispatch = useDispatch();

  const {state, setState} =  useBle();

  const scanTimeout = useRef<NodeJS.Timeout>();

  useFocusEffect(useCallback(()=>{
    console.log(btDataDeviceId)
    if(!!btDataDeviceId){
        navigation.navigate("BTConnected");
    }
  },[btDataDeviceId, navigation]))

  

  const scanDevices = useCallback(async () => {
    if (!state?.manager || state.bleState !== 'PoweredOn') {
      Alert.alert('Bluetooth Off');
      return;
    }
    
    setState?.(s => ({ ...s, scanning: true, devices: [] }));
    
    await state.manager.startDeviceScan(null, null, (error, device) => {
      if (error || !device?.name) return;
      setState?.(s => {
        if (!s.devices.find(d => d.id === device.id)) {
          return { ...s, devices: [...s.devices, device as BluetoothDevice] };
        }
        return s;
      });
    });
    
    if (scanTimeout.current) clearTimeout(scanTimeout.current);
    scanTimeout.current = setTimeout(async () => {
      state?.manager?.stopDeviceScan();
      setState?.(s => ({ ...s, scanning: false }));
    }, 5000);
  }, [setState, state?.bleState, state?.manager]);

  const connectDevice = async (deviceId: string) => {
    dispatch(setDeviceId(deviceId));
    navigation.navigate("BTConnected")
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
          BLE: {state?.bleState} | {state?.scanning ? '🔍 Scanning...' : ''}
        </Text>
        
        <TouchableOpacity 
          style={styles.scanButton}
          onPress={scanDevices}
          disabled={state?.scanning}
        >
          <Text style={styles.scanButtonText}>
            {state?.scanning ? 'Scanning...' : '🔍 Scan'}
          </Text>
        </TouchableOpacity>
      </View>


      {/* Devices List */}
      <FlatList
        data={state?.devices}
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