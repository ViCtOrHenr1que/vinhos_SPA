import { describe, expect, it, vi } from 'vitest';
import { isStringArray, readJSON, STORAGE_KEYS, writeJSON } from './storage';

describe('readJSON', () => {
  it('retorna o valor padrão quando a chave não existe', () => {
    expect(readJSON('inexistente', ['padrão'], isStringArray)).toEqual(['padrão']);
  });

  it('retorna o valor salvo quando ele é válido', () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['a', 'b']));
    expect(readJSON(STORAGE_KEYS.favorites, [], isStringArray)).toEqual(['a', 'b']);
  });

  it('ignora JSON corrompido', () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, '{quebrado');
    expect(readJSON(STORAGE_KEYS.favorites, [], isStringArray)).toEqual([]);
  });

  it('ignora dados com formato inesperado', () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify({ a: 1 }));
    expect(readJSON(STORAGE_KEYS.favorites, [], isStringArray)).toEqual([]);
  });

  it('continua funcionando quando o navegador bloqueia o armazenamento', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Acesso negado', 'SecurityError');
    });
    expect(readJSON(STORAGE_KEYS.favorites, ['padrão'], isStringArray)).toEqual(['padrão']);
  });
});

describe('writeJSON', () => {
  it('salva o valor serializado', () => {
    writeJSON('chave', { ok: true });
    expect(window.localStorage.getItem('chave')).toBe('{"ok":true}');
  });

  it('não lança erro quando o armazenamento está cheio ou indisponível', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Cota excedida', 'QuotaExceededError');
    });
    expect(() => writeJSON('chave', [1, 2, 3])).not.toThrow();
  });
});

describe('isStringArray', () => {
  it.each([
    [[], true],
    [['a', 'b'], true],
    [['a', 1], false],
    ['a', false],
    [null, false],
  ])('isStringArray(%o) = %s', (value, expected) => {
    expect(isStringArray(value)).toBe(expected);
  });
});
