import type { TypeDescriptor } from './data-type.js';

export enum WidgetType {
  TextInput = 'text-input',
  TextArea = 'text-area',
  NumberInput = 'number-input',
  Slider = 'slider',
  Toggle = 'toggle',
  Select = 'select',
  ColorPicker = 'color-picker',
  ImagePreview = 'image-preview',
  Hidden = 'hidden',
}

export interface ParameterCondition {
  parameterId: string;
  equals?: unknown;
  notEquals?: unknown;
}

export interface ParameterSchema {
  id: string;
  label: string;
  type: TypeDescriptor;
  widget: WidgetType;
  defaultValue?: unknown;
  widgetConfig?: Record<string, unknown>;
  required?: boolean;
  group?: string;
  order?: number;
  description?: string;
  visibleWhen?: ParameterCondition;
}
