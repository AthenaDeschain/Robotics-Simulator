export enum ComponentCategory {
  CONTROLLER = 'Controller',
  ACTUATOR = 'Actuator',
  SENSOR = 'Sensor',
  POWER = 'Power',
  CHASSIS = 'Chassis',
}

export interface PartDefinition {
  id: string;
  name: string;
  category: ComponentCategory;
  description: string;
  defaultProps: Record<string, string | number>;
  icon: string; // Lucide icon name or similar identifier
  cost: number; // in USD
  weight: number; // in grams
  powerConsumption?: number; // in mA (negative for batteries)
}

export interface PlacedPart {
  instanceId: string;
  defId: string;
  x: number;
  y: number;
  customProps: Record<string, string | number>;
}

export interface SimulationResult {
  viable: boolean;
  batteryLife: number; // Minutes
  totalWeight: number; // Grams
  totalCost: number; // USD
  feedback: string[];
  codeSnippet?: string;
  estimatedSpeed?: number; // m/s
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
