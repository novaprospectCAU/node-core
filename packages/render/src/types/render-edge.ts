export interface EdgeRenderDescriptor {
  edgeId: string;
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
  controlPoints: {
    cp1: { x: number; y: number };
    cp2: { x: number; y: number };
  };
  color: string;
  width: number;
}
