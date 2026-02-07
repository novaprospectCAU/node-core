import type { NodeSchema, NodeInstance, Rect } from '@node-core/schema';
import type { NodeTheme } from '../types/theme.js';
import type {
  NodeRenderDescriptor,
  PortRenderDescriptor,
  ParameterWidgetDescriptor,
} from '../types/render-node.js';

/**
 * Compute the full render layout for a node.
 * Returns a pure data descriptor — no DOM or GPU references.
 */
export function computeNodeLayout(
  schema: NodeSchema,
  instance: NodeInstance,
  theme: NodeTheme,
): NodeRenderDescriptor {
  const { position, size } = instance;

  const bounds: Rect = {
    x: position.x,
    y: position.y,
    width: size.width,
    height: size.height,
  };

  const headerColor = schema.color ?? theme.headerColor;

  // Compute port positions
  const ports: PortRenderDescriptor[] = [];

  const inputPorts = schema.inputs;
  const outputPorts = schema.outputs;

  const portStartY = theme.headerHeight + theme.paddingTop;

  // Input ports (left side)
  for (let i = 0; i < inputPorts.length; i++) {
    const port = inputPorts[i];
    const y = portStartY + i * theme.portSpacing;
    const color = theme.portColors[port.type.base] ?? theme.portColors.any;

    ports.push({
      portId: port.id,
      direction: 'input',
      position: { x: 0, y },
      radius: theme.portRadius,
      color,
      label: port.label,
      labelPosition: { x: theme.portLabelGap + theme.portRadius, y },
    });
  }

  // Output ports (right side)
  for (let i = 0; i < outputPorts.length; i++) {
    const port = outputPorts[i];
    const y = portStartY + i * theme.portSpacing;
    const color = theme.portColors[port.type.base] ?? theme.portColors.any;

    ports.push({
      portId: port.id,
      direction: 'output',
      position: { x: size.width, y },
      radius: theme.portRadius,
      color,
      label: port.label,
      labelPosition: { x: size.width - theme.portLabelGap - theme.portRadius, y },
    });
  }

  // Compute parameter widget positions
  const maxPorts = Math.max(inputPorts.length, outputPorts.length);
  const widgetStartY = portStartY + maxPorts * theme.portSpacing + theme.widgetSpacing;
  const widgetWidth = size.width - theme.paddingX * 2;

  const parameterWidgets: ParameterWidgetDescriptor[] = [];

  for (let i = 0; i < schema.parameters.length; i++) {
    const param = schema.parameters[i];
    // Skip hidden parameters
    if (param.widget === 'hidden') continue;

    const y = widgetStartY + i * (theme.widgetHeight + theme.widgetSpacing);

    parameterWidgets.push({
      parameterId: param.id,
      widgetType: param.widget,
      bounds: {
        x: theme.paddingX,
        y,
        width: widgetWidth,
        height: theme.widgetHeight,
      },
      displayValue: String(instance.parameters[param.id] ?? param.defaultValue ?? ''),
    });
  }

  return {
    nodeId: instance.id,
    bounds,
    visual: {
      backgroundColor: theme.backgroundColor,
      headerColor,
      borderColor: theme.borderColor,
      title: schema.title,
      cornerRadius: theme.cornerRadius,
    },
    ports,
    parameterWidgets,
  };
}
