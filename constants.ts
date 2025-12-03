import { ComponentCategory, PartDefinition } from './types';

export const COMPONENT_LIBRARY: PartDefinition[] = [
  {
    id: 'arduino-uno',
    name: 'Arduino Uno R3',
    category: ComponentCategory.CONTROLLER,
    description: 'Standard microcontroller board.',
    defaultProps: { clockSpeed: '16MHz', voltage: '5V', pins: 14 },
    icon: 'Cpu',
    cost: 23.00,
    weight: 25,
    powerConsumption: 50
  },
  {
    id: 'esp32',
    name: 'ESP32 Dev Module',
    category: ComponentCategory.CONTROLLER,
    description: 'Wi-Fi & Bluetooth MCU.',
    defaultProps: { clockSpeed: '240MHz', voltage: '3.3V', pins: 30 },
    icon: 'Wifi',
    cost: 6.50,
    weight: 10,
    powerConsumption: 80
  },
  {
    id: 'dc-motor-tt',
    name: 'TT Gear Motor',
    category: ComponentCategory.ACTUATOR,
    description: 'Yellow DC gear motor 1:48.',
    defaultProps: { voltage: '3-6V', rpm: 200, torque: '0.8kg.cm' },
    icon: 'Settings',
    cost: 2.50,
    weight: 30,
    powerConsumption: 250
  },
  {
    id: 'servo-sg90',
    name: 'SG90 Micro Servo',
    category: ComponentCategory.ACTUATOR,
    description: '9g positional servo.',
    defaultProps: { voltage: '4.8V', torque: '1.8kg.cm', angle: 180 },
    icon: 'RotateCw',
    cost: 3.00,
    weight: 9,
    powerConsumption: 100
  },
  {
    id: 'lipo-2s',
    name: '7.4V LiPo Battery',
    category: ComponentCategory.POWER,
    description: '2000mAh 2S 30C.',
    defaultProps: { voltage: '7.4V', capacity: 2000, type: 'LiPo' },
    icon: 'BatteryMedium',
    cost: 15.00,
    weight: 100,
    powerConsumption: -2000 // Negative means it provides power (mAh capacity essentially, simplified)
  },
  {
    id: 'aa-pack',
    name: '4xAA Battery Holder',
    category: ComponentCategory.POWER,
    description: '6V supply with alkaline.',
    defaultProps: { voltage: '6V', capacity: 2500, type: 'Alkaline' },
    icon: 'Battery',
    cost: 2.00,
    weight: 60,
    powerConsumption: -2500
  },
  {
    id: 'hc-sr04',
    name: 'Ultrasonic Sensor',
    category: ComponentCategory.SENSOR,
    description: 'Distance measuring module.',
    defaultProps: { range: '2cm-400cm', voltage: '5V' },
    icon: 'Radar',
    cost: 1.50,
    weight: 8,
    powerConsumption: 15
  },
  {
    id: 'camera-module',
    name: 'OV7670 Camera',
    category: ComponentCategory.SENSOR,
    description: 'VGA Camera Module.',
    defaultProps: { resolution: '640x480', voltage: '3.3V' },
    icon: 'Camera',
    cost: 5.00,
    weight: 12,
    powerConsumption: 60
  },
  {
    id: 'chassis-2wd',
    name: '2WD Acrylic Chassis',
    category: ComponentCategory.CHASSIS,
    description: 'Basic robot base.',
    defaultProps: { material: 'Acrylic', wheels: 2 },
    icon: 'Box',
    cost: 12.00,
    weight: 150,
    powerConsumption: 0
  }
];
