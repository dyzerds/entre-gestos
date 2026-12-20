# Entre Gestos

[Aprender Língua Gestual Portuguesa](https://dyzerds.github.io/entre-gestos/)

Uma introdução à LGP para quem lê português europeu. Explora o alfabeto manual, pratica a soletração de nomes e revê as letras com exercícios de reconhecimento. As aulas guiadas sobre saudações, números e língua incluem referências externas. Os exercícios são de iniciação e ainda não foram validados por um docente surdo de LGP.

## Proteger o progresso

- Cria um perfil por pessoa em **O meu perfil** quando partilhares um dispositivo. São perfis locais, sem palavras-passe. Usa uma alcunha. Qualquer utilizador do mesmo navegador pode abri-los.
- Cada atividade é guardada no navegador em IndexedDB e localStorage, quando disponíveis. A aplicação não envia o histórico para o repositório. Os nomes usados para soletrar ficam em memória durante o exercício.
- Em **Guardar progresso**, escolhe **Guardar cópia** e guarda o JSON num local privado. O ficheiro inclui o nome do perfil, identificador e histórico. Não o publiques.
- Em navegadores compatíveis, **Escolher pasta** ativa uma cópia automática após cada atividade. Usa uma pasta dedicada e privada, que pode estar no teu serviço de sincronização. Se a permissão expirar, volta a ligar a pasta. O navegador tem de conseguir terminar a escrita.
- Para mudar de dispositivo, abre **Restaurar** e seleciona o JSON atualizado. A importação junta as atividades com o mesmo identificador de perfil. Não há sincronização de contas em tempo real. Evita editar a mesma cópia a partir de vários dispositivos em simultâneo.
- Limpar os dados do site, usar navegação privada ou perder o dispositivo pode apagar as duas cópias locais. Mantém sempre uma cópia externa atualizada. O armazenamento pertence à origem web, partilhada com outros sites no mesmo domínio GitHub Pages.

## Desenvolvimento

O diretório `docs/` é o site estático, servido pelo GitHub Pages a partir de `main`. Não há compilação nem dependências de produção. Para testar, executa `python -m http.server 8000 --directory docs --bind 127.0.0.1` e abre http://127.0.0.1:8000/. Usa `npm test` com Node 22 ou superior.

- `core.js` contém o catálogo, a agenda de revisões e o formato de cópia v1. Preserva os identificadores das aulas e testa migrações antes de alterar o formato.
- `storage.js` junta atividades pelo identificador único e trata das cópias externas.
- `app.js` gere a navegação por fragmentos e as atividades. Os caminhos relativos permitem servir o projeto em subdiretórios.
- `pictures.js` identifica as imagens locais de A a Z. Mantém a ordem e confirma a correspondência visual em cada alteração.

### Créditos

As [26 ilustrações do alfabeto manual](https://commons.wikimedia.org/wiki/Category:Portuguese_manual_alphabet) são do Secretariado Nacional para a Reabilitação e Integração das Pessoas com Deficiências, Gestuário da Língua Gestual Portuguesa, via Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). O site oculta as legendas por CSS. Os créditos na aplicação incluem ligações individuais aos ficheiros LGP a.jpg a LGP z.jpg. A ilustração de boas-vindas é decorativa e foi gerada com IA.

As demonstrações de [RTP Ensina](https://ensina.rtp.pt/artigo/dizer-o-abecedario-em-lingua-gestual/) e [Infopédia](https://www.infopedia.pt/dicionarios/lingua-gestual/Ol%C3%A1) são consultadas nos sites de origem. Licenças de [Lucide](docs/assets/lucide-license.txt) e [Plus Jakarta Sans](docs/assets/font-license.txt).

### Próximas etapas

Validar as pistas visuais e os exercícios com um docente surdo de LGP. Obter autorização para mostrar vídeos contextuais diretamente nas aulas. Testar a retenção com novos aprendentes e a recuperação de progresso em vários dispositivos antes de expandir o curso.
