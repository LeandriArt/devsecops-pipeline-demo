const { add, health } = require('../src/app');

describe('health', () => {
  test('returns the service state', () => {
    expect(health()).toEqual({
      status: 'ok',
      service: 'devsecops-pipeline-demo'
    });
  });
});

describe('add', () => {
  test('adds two finite numbers', () => {
    expect(add(2, 3)).toBe(5);
  });

  test('rejects non-finite operands', () => {
    expect(() => add(2, Number.NaN)).toThrow(TypeError);
  });
});
