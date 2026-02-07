export interface NodeTheme {
  // Node body
  backgroundColor: string;
  headerColor: string;
  borderColor: string;
  selectedBorderColor: string;
  cornerRadius: number;

  // Text
  titleColor: string;
  titleFontSize: number;
  labelColor: string;
  labelFontSize: number;

  // Ports
  portRadius: number;
  portSpacing: number;
  portColors: Record<string, string>;  // DataType → color

  // Layout
  headerHeight: number;
  paddingX: number;
  paddingTop: number;
  paddingBottom: number;
  portLabelGap: number;

  // Parameter widgets
  widgetHeight: number;
  widgetSpacing: number;
}
