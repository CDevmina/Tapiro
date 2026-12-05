const { escapeRegex } = require('../../utils/helperUtil');

describe('escapeRegex', () => {
  test('makes regex metacharacters match literally', () => {
    const re = new RegExp(escapeRegex('a.b*(c)'), 'i');
    expect(re.test('A.B*(C)')).toBe(true);
    expect(re.test('axbbbc')).toBe(false);
  });

  test('turns a catastrophic-backtracking pattern into plain text', () => {
    const re = new RegExp(escapeRegex('(a+)+$'));
    expect(re.test('(a+)+$')).toBe(true);
    expect(re.test('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!')).toBe(false);
  });

  test('a lone ".*" no longer matches everything', () => {
    expect(new RegExp(escapeRegex('.*')).test('anything')).toBe(false);
  });
});
