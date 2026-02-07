import type { NodeTheme } from '../types/theme.js';

export const defaultTheme: NodeTheme = {
  // Node body
  backgroundColor: '#2d2d2d',
  headerColor: '#3d3d3d',
  borderColor: '#555555',
  selectedBorderColor: '#4a9eff',
  cornerRadius: 8,

  // Text
  titleColor: '#ffffff',
  titleFontSize: 12,
  labelColor: '#cccccc',
  labelFontSize: 10,

  // Ports
  portRadius: 5,
  portSpacing: 24,
  portColors: {
    string: '#a1e44d',
    number: '#4dc4e4',
    boolean: '#e44d4d',
    integer: '#4d8be4',
    array: '#e4a14d',
    object: '#b84de4',
    image: '#e44da1',
    any: '#999999',
    trigger: '#ffffff',
  },

  // Layout
  headerHeight: 28,
  paddingX: 12,
  paddingTop: 8,
  paddingBottom: 12,
  portLabelGap: 8,

  // Parameter widgets
  widgetHeight: 20,
  widgetSpacing: 4,
};
