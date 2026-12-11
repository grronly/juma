# Casa em Dia

App de finanças da casa do Juan e do Maicon. Funciona no navegador do celular e pode ser instalado na tela inicial, como um app.

## O que tem

- **Início:** quanto entrou, quanto saiu e quanto sobra no mês, para onde foi o dinheiro e as assinaturas que cobram nos próximos 7 dias.
- **Gastos:** saídas e entradas com valor, descrição, categoria, data e quem pagou. Filtros por tipo, categoria e pessoa.
- **Assinaturas:** nome, valor, dia da cobrança, cartão e quem paga. Mostra o total fixo do mês e do ano. Dá para pausar sem apagar.
- **Lista da casa:** itens de mercado, limpeza e casa. Ao marcar como comprado, você escolhe se ele vira gasto.
- **Sonhos:** cada sonho guarda quanto já tem, com meta opcional e histórico de valores guardados e retirados.
- **Dados:** exportar e importar atualizações entre os dois celulares.

## Como os dois celulares ficam iguais

Não existe servidor nem planilha. Cada celular guarda os próprios dados no navegador.

1. Quem lançou coisas toca em **Dados → Exportar atualização**. No celular, abre a tela de compartilhar: mande o arquivo pelo WhatsApp.
2. O outro salva o arquivo e toca em **Dados → Importar atualização**.
3. O app compara tudo: adiciona o que falta, não duplica o que os dois já têm e, quando a mesma coisa foi editada nos dois celulares, fica a edição mais recente.
4. O que foi apagado num celular também é apagado no outro, e uma importação antiga não traz de volta.

Se o arquivo não abrir, dá para usar **Colar texto da atualização**: o exportar sempre mostra o texto com um botão de copiar.

Dica: façam a troca nos dois sentidos (um exporta e o outro importa, depois o contrário) para os dois ficarem iguais.

Atenção: limpar os dados do navegador apaga o que está no celular. Exportar de vez em quando também serve de cópia de segurança.

## Como subir no GitHub

1. Entre em github.com e crie um repositório novo (por exemplo, `casa-em-dia`).
2. Na página do repositório, toque em **Add file → Upload files** e envie todos os arquivos desta pasta, mantendo a pasta `icons`.
3. Toque em **Commit changes**.

Ou pelo terminal, dentro desta pasta:

```bash
git init
git add .
git commit -m "Casa em Dia: primeira versão"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/casa-em-dia.git
git push -u origin main
```

## Como publicar no GitHub Pages (para abrir no celular)

1. No repositório, abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.
3. Em um ou dois minutos o endereço aparece no topo da página, no formato `https://SEU-USUARIO.github.io/casa-em-dia/`.

O GitHub Pages gratuito só publica repositórios públicos. Os dados de vocês não ficam no repositório: ficam só nos celulares. O código pode ser público sem expor nenhum gasto.

## Como instalar no celular

- **iPhone (Safari):** abra o endereço, toque em Compartilhar → **Adicionar à Tela de Início**.
- **Android (Chrome):** abra o endereço, toque no menu ⋮ → **Instalar app** ou **Adicionar à tela inicial**.

Depois de instalado, abre sem internet.

## Arquivos

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | A página do app |
| `styles.css` | Visual (preto e amarelo da Juma) |
| `app.js` | Telas, formulários, exportar e importar |
| `merge.js` | A regra de mesclagem da importação |
| `manifest.webmanifest` | Nome e ícone para instalar na tela inicial |
| `sw.js` | Guarda os arquivos para abrir sem internet |
| `icons/` | Ícones do app |
| `exemplos/` | Dois arquivos de atualização de exemplo, para testar o importar |

## Próximos passos possíveis

- Leitura da nota fiscal do mercado para comparar preços mês a mês.
- Categorias personalizadas.
- Gráfico de gastos ao longo dos meses.
