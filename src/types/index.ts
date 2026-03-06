export type Direction = 'north' | 'east' | 'south' | 'west';

export interface Position {
  x: number;
  y: number;
}

export interface Command {
  direction: Direction;
  steps: number;
}

export interface CleaningRequest {
  start: Position;
  commands: Command[];
}

export interface ExecutionRecord {
  id: number;
  timestamp: string;
  commands: number;
  result: number;
  duration: number;
}
