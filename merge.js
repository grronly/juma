/* Mesclagem dos dados do app Casa em Dia.
   Cada registro tem: id (único), editadoEm (milissegundos) e excluido (true/false).
   Regra: o que falta entra; o que já existe fica igual; se o mesmo registro foi
   editado nos dois celulares, fica a versão com a edição mais recente.
   Exclusões viajam como "excluido: true", então uma importação não traz de volta
   algo que foi apagado depois. */
(function (raiz) {
  const COLECOES = ['gastos', 'assinaturas', 'lista', 'sonhos', 'depositos'];
  const APP_ID = 'casa-em-dia';

  function valido(r) {
    return r && typeof r === 'object' && typeof r.id === 'string' && r.id.length > 0 &&
      typeof r.editadoEm === 'number' && isFinite(r.editadoEm);
  }

  // Confere se o arquivo é deste app e devolve só a parte de dados.
  function lerArquivo(texto) {
    let obj;
    try { obj = JSON.parse(texto); } catch (e) { throw new Error('O arquivo não é um JSON válido.'); }
    if (!obj || obj.app !== APP_ID || !obj.dados || typeof obj.dados !== 'object') {
      throw new Error('Esse arquivo não é uma atualização do Casa em Dia.');
    }
    return obj;
  }

  function mesclar(local, entrada) {
    const resultado = {};
    const resumo = { novos: 0, atualizados: 0, removidos: 0, iguais: 0, ignorados: 0 };
    for (const col of COLECOES) {
      const mapa = new Map();
      for (const r of (local && local[col]) || []) if (valido(r)) mapa.set(r.id, r);
      for (const r of (entrada && entrada[col]) || []) {
        if (!valido(r)) { resumo.ignorados++; continue; }
        const atual = mapa.get(r.id);
        if (!atual) {
          mapa.set(r.id, r);
          if (!r.excluido) resumo.novos++;
        } else if (r.editadoEm > atual.editadoEm) {
          mapa.set(r.id, r);
          if (r.excluido && !atual.excluido) resumo.removidos++;
          else if (!r.excluido) resumo.atualizados++;
        } else {
          resumo.iguais++;
        }
      }
      resultado[col] = Array.from(mapa.values());
    }
    return { dados: resultado, resumo };
  }

  const api = { COLECOES, APP_ID, mesclar, lerArquivo, valido };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Mescla = api;
})(typeof window !== 'undefined' ? window : globalThis);
