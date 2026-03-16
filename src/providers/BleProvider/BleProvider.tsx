import { createContext, useContext, useEffect, useState } from 'react';
import { BleManager, Device } from 'react-native-ble-plx';

export interface BluetoothDevice extends Device {
  name: string | null;
}

const BleContext = createContext<{
  state: {
    devices: BluetoothDevice[];
    connectedDevice: BluetoothDevice | null;
    scanning: boolean;
    bleState: string;
    manager: BleManager | null;
  };
  setState: React.Dispatch<
    React.SetStateAction<{
      devices: BluetoothDevice[];
      connectedDevice: BluetoothDevice | null;
      scanning: boolean;
      bleState: string;
      manager: BleManager | null;
    }>
  >;
} | null>(null);

const BleProvider:React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [state, setState] = useState({
    devices: [] as BluetoothDevice[],
    connectedDevice: null as BluetoothDevice | null,
    scanning: false,
    bleState: 'unknown' as string,
    manager: null as BleManager | null,
  });

  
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

  return (
    <BleContext.Provider value={{ state, setState }}>
      {children}
    </BleContext.Provider>
  );
};

export default BleProvider;

export const useBle = () => {
    
const ESP32_SERVICE_UUID = '6E400001-B5A3-F393-E0A9-E50E24DCCA9E';
const ESP32_WRITE_UUID = '6E400002-B5A3-F393-E0A9-E50E24DCCA9E';
    const uc = useContext(BleContext);

    return {state:uc?.state, setState: uc?.setState, ESP32_SERVICE_UUID, ESP32_WRITE_UUID}
};
