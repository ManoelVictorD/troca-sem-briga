// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from '../src/ui.js';
import { avaliar } from '../src/lib/regras.js';

const base = {
  canal: 'internet', motivo: 'arrependimento', tipoProduto: 'duravel',
  dataBase: '2026-12-19', nota: 'sim', embalagem: 'intacta',
  promessa: 'nao-sei', situacao: 'ainda-nao',
  produto: 'camiseta tamanho M', loja: '', essencial: false, defeitoOculto: false,
};

describe('estados da interface (A95)', () => {
  it('sucesso dentro do prazo: vale-troca, fita e texto pronto', () => {
    const node = montarResultado(document, base, avaliar(base, '2026-12-22'));
    expect(node.dataset.estado).toBe('sucesso');
    expect(node.querySelector('.veredito-cartao.vale-dentro')).not.toBeNull();
    expect(node.textContent).toContain('DENTRO DO PRAZO: PEÇA A TROCA OU A DEVOLUÇÃO');
    expect(node.textContent).toContain('limite 26/12/2026');
    expect(node.querySelector('.fita-prazo').getAttribute('aria-label')).toContain('Prazo de 7 dia(s)');
    expect(node.querySelector('.fita-decorrido').style.width).toBe('43%');
    expect(node.querySelectorAll('.sinal-ok')).toHaveLength(5);
    expect(node.querySelector('.bloco-escalada')).toBeNull();
    expect(node.textContent).toContain('Lista de conferência antes de pedir');
    expect(node.textContent).toContain('Texto pronto para pedir a troca');
    expect(node.textContent).toContain('art. 49');
  });

  it('promessa, acordo, confira e vencido têm vale próprio', () => {
    const promessa = montarResultado(document, base, avaliar({ ...base, canal: 'loja-fisica', promessa: 'sim' }, '2026-12-22'));
    expect(promessa.querySelector('.vale-promessa')).not.toBeNull();
    const acordo = montarResultado(document, base, avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao' }, '2026-12-22'));
    expect(acordo.querySelector('.vale-acordo')).not.toBeNull();
    expect(acordo.textContent).toContain('sem limite legal');
    expect(acordo.querySelector('.fita-decorrido').style.width).toBe('0%');
    const confira = montarResultado(document, base, avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao-sei' }, '2026-12-22'));
    expect(confira.querySelector('.vale-confira')).not.toBeNull();
    const vencido = montarResultado(document, base, avaliar(base, '2026-12-27'));
    expect(vencido.querySelector('.vale-vencido')).not.toBeNull();
    expect(vencido.textContent).toContain('PRAZO DA REGRA GERAL JÁ PASSOU');
    expect(vencido.querySelector('.fita-decorrido').style.width).toBe('100%');
  });

  it('recusa mostra escalada e selo grave', () => {
    const e = { ...base, situacao: 'loja-recusou' };
    const node = montarResultado(document, e, avaliar(e, '2026-12-22'));
    expect(node.querySelector('.bloco-escalada')).not.toBeNull();
    expect(node.querySelectorAll('.sinal-grave')).toHaveLength(1);
    expect(node.textContent).toContain('Registre no Procon');
  });

  it('ações chamam os callbacks, inclusive copiar texto', () => {
    const onSalvar = vi.fn(); const onCopiar = vi.fn(); const onImprimir = vi.fn(); const onCopiarTexto = vi.fn();
    const node = montarResultado(document, base, avaliar(base, '2026-12-22'), { onSalvar, onCopiar, onImprimir, onCopiarTexto });
    const botoes = [...node.querySelectorAll('.acoes-resultado button')];
    expect(botoes.map((b) => b.textContent)).toEqual(['Salvar esta conferência', 'Copiar resumo', 'Imprimir / PDF']);
    botoes.forEach((b) => b.click());
    node.querySelector('.texto-pronto button').click();
    expect(onSalvar).toHaveBeenCalledTimes(1);
    expect(onCopiar).toHaveBeenCalledTimes(1);
    expect(onImprimir).toHaveBeenCalledTimes(1);
    expect(onCopiarTexto).toHaveBeenCalledTimes(1);
  });

  it('sem callbacks não quebra ao clicar', () => {
    const node = montarResultado(document, base, avaliar(base, '2026-12-22'));
    node.querySelectorAll('button').forEach((b) => b.click());
    expect(node.dataset.estado).toBe('sucesso');
  });

  it('produto com payload vira texto, nunca marcação', () => {
    const e = { ...base, produto: '<img src=x onerror=alert(1)>' };
    const node = montarResultado(document, e, avaliar(e, '2026-12-22'));
    expect(node.querySelector('img')).toBeNull();
    expect(node.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('carregando: skeleton com aria-busy e role status', () => {
    const node = montarCarregando(document, 'Carregando conferências importadas…');
    expect(node.dataset.estado).toBe('carregando');
    expect(node.getAttribute('aria-busy')).toBe('true');
    expect(node.getAttribute('role')).toBe('status');
    expect(montarCarregando(document).textContent).toContain('Carregando…');
  });

  it('vazio e erro legíveis', () => {
    const vazio = montarVazio(document);
    expect(vazio.dataset.estado).toBe('vazio');
    expect(vazio.textContent).toContain('Nenhuma conferência ainda');
    const erro = montarErro(document, ['Informe a data do recebimento no formato válido, por exemplo 25/12/2026.']);
    expect(erro.dataset.estado).toBe('erro');
    expect(erro.getAttribute('role')).toBe('alert');
    expect(erro.textContent).toContain('Confira o preenchimento:');
  });

  it('salvos: vazio, lista com abrir/apagar e payload como texto', () => {
    expect(montarSalvos(document, []).dataset.estado).toBe('vazio');
    const onAbrir = vi.fn(); const onApagar = vi.fn();
    const casos = [{ id: 'a', rotulo: '<img src=x onerror=alert(1)>', salvoEm: '', entrada: base }];
    const node = montarSalvos(document, casos, { onAbrir, onApagar });
    expect(node.querySelector('img')).toBeNull();
    expect(node.textContent).toContain('<img src=x onerror=alert(1)>');
    const botoes = [...node.querySelectorAll('button')];
    botoes[0].click(); botoes[1].click();
    expect(onAbrir).toHaveBeenCalledWith(casos[0]);
    expect(onApagar).toHaveBeenCalledWith(casos[0]);
    const semCb = montarSalvos(document, casos);
    semCb.querySelectorAll('button').forEach((b) => b.click());
  });
});
