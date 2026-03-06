import { RobotCleaningService } from '../src/services/robotCleaningService';
import { Position, Command } from '../src/types';

describe('RobotCleaningService', () => {
  let service: RobotCleaningService;

  beforeEach(() => {
    service = new RobotCleaningService();
  });

  const setupAlgorithmSpies = (expectIntervalUnion: boolean) => {
    const intervalUnionSpy = jest.spyOn(service as any, 'calculateWithIntervalUnions');
    const setSpy = jest.spyOn(service as any, 'calculateWithSet');

    return {
      intervalUnionSpy,
      setSpy,
      assertCorrectAlgorithmCalled: () => {
        if (expectIntervalUnion) {
          expect(intervalUnionSpy).toHaveBeenCalledTimes(1);
          expect(setSpy).not.toHaveBeenCalled();
        } else {
          expect(setSpy).toHaveBeenCalledTimes(1);
          expect(intervalUnionSpy).not.toHaveBeenCalled();
        }
      },
      cleanup: () => {
        intervalUnionSpy.mockRestore();
        setSpy.mockRestore();
      }
    };
  };

  describe('calculateUniquePlacesCleaned', () => {
    it('should count starting position', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);
      
      expect(spies.intervalUnionSpy).not.toHaveBeenCalled();
      expect(spies.setSpy).not.toHaveBeenCalled();

      expect(result).toBe(1);

      spies.cleanup();
    });

    it('should satisfy technical case example', async () => {
      const start: Position = { x: 10, y: 22 };
      const commands: Command[] = [
        { direction: 'east', steps: 2 },
        { direction: 'north', steps: 1 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(4);
      
      spies.cleanup();
    });

    it('should count all positions along the path', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'north', steps: 3 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(4);
      
      spies.cleanup();
    });

    it('should handle overlapping paths', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'east', steps: 2 },
        { direction: 'west', steps: 2 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(3);
      
      spies.cleanup();
    });

    it('should handle square path', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'north', steps: 2 },
        { direction: 'east', steps: 2 },
        { direction: 'south', steps: 2 },
        { direction: 'west', steps: 2 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(8);
      
      spies.cleanup();
    });

    it('should handle negative coordinates', async () => {
      const start: Position = { x: -10, y: -10 };
      const commands: Command[] = [
        { direction: 'north', steps: 5 },
        { direction: 'east', steps: 5 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(11);
      
      spies.cleanup();
    });

    it('should handle large step counts', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'east', steps: 1000 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(1001);
      
      spies.cleanup();
    });

    it('should handle all four directions', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'north', steps: 1 },
        { direction: 'east', steps: 1 },
        { direction: 'south', steps: 1 },
        { direction: 'west', steps: 1 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(4);
      
      spies.cleanup();
    });

    it('should handle single step in each direction', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'south', steps: 1 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(2);
      
      spies.cleanup();
    });

    it('should handle complex overlapping path', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'north', steps: 3 },
        { direction: 'east', steps: 3 },
        { direction: 'south', steps: 3 },
        { direction: 'west', steps: 3 },
        { direction: 'north', steps: 1 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(12);
      
      spies.cleanup();
    });

    it('should handle boundary values', async () => {
      const start: Position = { x: 100000, y: 100000 };
      const commands: Command[] = [
        { direction: 'west', steps: 1 },
      ];

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(2);
      
      spies.cleanup();
    });

    it('should handle many commands', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = Array(100).fill(null).map((_, i) => ({
        direction: ['north', 'east', 'south', 'west'][i % 4] as any,
        steps: 1,
      }));

      const spies = setupAlgorithmSpies(false);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBeGreaterThan(0);
      
      spies.cleanup();
    });

    it.each([
      [
        'Set algorithm with ≤10M steps',
        { x: 0, y: 0 },
        [{ direction: 'east', steps: 10_000_000 }] as Command[],
        false,
        10_000_001,
      ],
      [
        'IntervalUnion algorithm with >10M steps',
        { x: 0, y: 0 },
        [{ direction: 'east', steps: 10_000_001 }] as Command[],
        true,
        10_000_002,
      ],
    ])('should trigger %s', async (_label, start: Position, commands: Command[], expectIntervalUnion: boolean, expected: number) => {
      const spies = setupAlgorithmSpies(expectIntervalUnion);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(expected);
      
      spies.cleanup();
    });

    it('should handle perpendicular intersection with IntervalUnion', async () => {
      const start: Position = { x: 0, y: 0 };
      const commands: Command[] = [
        { direction: 'east', steps: 5_000_000 },
        { direction: 'north', steps: 5_000_000 },
        { direction: 'west', steps: 5_000_000 },
        { direction: 'south', steps: 5_000_000 },
      ];

      const spies = setupAlgorithmSpies(true);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(20_000_000);
      
      spies.cleanup();
    });

    it.each([
      [
        'overlapping horizontal segments',
        { x: 0, y: 0 },
        [
          { direction: 'east', steps: 5_000_000 },
          { direction: 'west', steps: 5_000_000 },
          { direction: 'east', steps: 2_500_000 },
        ] as Command[],
        5_000_001,
      ],
      [
        'overlapping vertical segments',
        { x: 0, y: 0 },
        [
          { direction: 'north', steps: 5_000_000 },
          { direction: 'south', steps: 5_000_000 },
          { direction: 'north', steps: 2_500_000 },
        ] as Command[],
        5_000_001,
      ],
    ])('should handle %s with IntervalUnion', async (_label, start: Position, commands: Command[], expected: number) => {
      const spies = setupAlgorithmSpies(true);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(expected);
      
      spies.cleanup();
    });

    it('should handle complex cross pattern with IntervalUnion', async () => {
      const start: Position = { x: 2_500_000, y: 0 };
      const commands: Command[] = [
        { direction: 'north', steps: 5_000_000 },
        { direction: 'south', steps: 10_000_000 },
        { direction: 'north', steps: 5_000_000 },
        { direction: 'west', steps: 2_500_000 },
        { direction: 'east', steps: 5_000_000 },
      ];

      const spies = setupAlgorithmSpies(true);

      const result = await service.calculateUniquePlacesCleaned(start, commands);

      spies.assertCorrectAlgorithmCalled();
      expect(result).toBe(15_000_001);
      
      spies.cleanup();
    });
  });
});
