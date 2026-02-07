import type { EdgeRenderDescriptor } from '../types/render-edge.js';

/**
 * Compute edge render descriptor from source and target port world positions.
 */
export function computeEdgeLayout(
  edgeId: string,
  sourcePos: { x: number; y: number },
  targetPos: { x: number; y: number },
  color: string = '#888888',
  width: number = 2,
): EdgeRenderDescriptor {
  const dx = targetPos.x - sourcePos.x;
  const tension = Math.min(Math.abs(dx) * 0.5, 100);

  return {
    edgeId,
    sourcePosition: sourcePos,
    targetPosition: targetPos,
    controlPoints: {
      cp1: { x: sourcePos.x + tension, y: sourcePos.y },
      cp2: { x: targetPos.x - tension, y: targetPos.y },
    },
    color,
    width,
  };
}
