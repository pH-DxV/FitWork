import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { Validadores } from './validadores';

describe('Validadores', () => {
  it('deve rejeitar strings compostas apenas por espaços ou com menos de 2 caracteres úteis', () => {
    expect(Validadores.naoSomenteEspacos(new FormControl('   '))).toEqual({ somenteEspacos: true });
    expect(Validadores.naoSomenteEspacos(new FormControl(' a '))).toEqual({
      minlength: { requiredLength: 2, actualLength: 1 },
    });
    expect(Validadores.naoSomenteEspacos(new FormControl('Whey'))).toBeNull();
  });

  it('deve validar formato de preço com até 8 inteiros e 2 casas decimais', () => {
    expect(Validadores.preco(new FormControl('149.90'))).toBeNull();
    expect(Validadores.preco(new FormControl('149.999'))).toEqual({ precoFormato: true });
  });

  it('deve exigir senha forte com maiúscula, minúscula e número', () => {
    expect(Validadores.senhaForte(new FormControl('fraca123'))).toEqual({ senhaFraca: true });
    expect(Validadores.senhaForte(new FormControl('Forte123'))).toBeNull();
  });
});
