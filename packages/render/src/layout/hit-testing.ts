import type { Rect, Position } from '@node-core/schema';
import type { NodeRenderDescriptor, PortRenderDescriptor } from '../types/render-node.js';

/**
 * Test if a point is inside a rectangle
 */
export function pointInRect(point: Position, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

/**
 * Test if a point is near a port (within port radius)
 */
export function hitTestPort(
  worldPoint: Position,
  nodeDescriptor: NodeRenderDescriptor,
): PortRenderDescriptor | null {
  for (const port of nodeDescriptor.ports) {
    const portWorldX = nodeDescriptor.bounds.x + port.position.x;
    const portWorldY = nodeDescriptor.bounds.y + port.position.y;

    const dx = worldPoint.x - portWorldX;
    const dy = worldPoint.y - portWorldY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Use 2x radius as hit target for easier interaction
    if (dist <= port.radius * 2) {
      return port;
    }
  }

  return null;
}

/**
 * Test if a point is inside a node's bounds
 */
export function hitTestNode(
  worldPoint: Position,
  nodeDescriptor: NodeRenderDescriptor,
): boolean {
  return pointInRect(worldPoint, nodeDescriptor.bounds);
}

/**
 * Test if a point is inside the node header area
 */
export function hitTestNodeHeader(
  worldPoint: Position,
  nodeDescriptor: NodeRenderDescriptor,
  headerHeight: number,
): boolean {
  const headerRect: Rect = {
    x: nodeDescriptor.bounds.x,
    y: nodeDescriptor.bounds.y,
    width: nodeDescriptor.bounds.width,
    height: headerHeight,
  };
  return pointInRect(worldPoint, headerRect);
}
