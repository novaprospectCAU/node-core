import type { Rect } from '@node-core/schema';
import type { WidgetType } from '@node-core/schema';

export interface PortRenderDescriptor {
  portId: string;
  direction: 'input' | 'output';
  position: { x: number; y: number };  // relative to node
  radius: number;
  color: string;
  label: string;
  labelPosition: { x: number; y: number };
}

export interface ParameterWidgetDescriptor {
  parameterId: string;
  widgetType: WidgetType;
  bounds: Rect;
  displayValue: string;
}

export interface NodeRenderDescriptor {
  nodeId: string;
  bounds: Rect;
  visual: {
    backgroundColor: string;
    headerColor: string;
    borderColor: string;
    title: string;
    cornerRadius: number;
  };
  ports: PortRenderDescriptor[];
  parameterWidgets: ParameterWidgetDescriptor[];
}
