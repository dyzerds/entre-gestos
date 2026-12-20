# Entre Gestos

[Aprender Língua Gestual Portuguesa](https://dyzerds.github.io/entre-gestos/)

Uma introdução à LGP para quem lê português europeu. Explora o alfabeto manual, pratica a soletração de nomes e revê as letras com exercícios de reconhecimento. As aulas guiadas sobre saudações, números e língua incluem referências externas. Os exercícios são de iniciação e ainda não foram validados por um docente surdo de LGP.

## Conta e sincronização

Escolhe **Entrar** e **Criar conta**. Usa o mesmo email e palavra-passe nos outros dispositivos. Para transferir atividades antigas, abre **A minha conta**, escolhe o teu perfil local e confirma **Juntar progresso**. Se o histórico só existir noutro navegador, faz a transferência nesse navegador ou importa o ficheiro guardado. Os perfis locais continuam disponíveis depois de terminares a sessão.

Quando o estado indica **Sincronizado**, o servidor confirmou a receção das atividades. Se estiveres sem rede, volta a ligar-te e aguarda a confirmação antes de mudar de dispositivo. Se vires um erro, guarda uma cópia e tenta novamente. A primeira abertura da aplicação requer internet.

O Firebase Authentication gere o email e o acesso. O Cloud Firestore guarda um documento por atividade, identificado por um UUID, com tipo, item, data e hora. A base de dados está em europe-west1 no plano gratuito. As regras restringem o acesso à conta respetiva. Não é permitido substituir registos por dados diferentes. Há limites de utilização no plano gratuito. O serviço depende da disponibilidade e da quota do Firebase.

Por predefinição a sessão fica neste separador. Usa **Manter a sessão** apenas num dispositivo pessoal. Num computador partilhado, termina sempre a sessão depois de sincronizar. O navegador mantém uma cópia local de trabalho por conta e pode conservar atividades pendentes após sair.

## Perfis locais e cópias de segurança

- Cria um perfil por pessoa em **O meu perfil** quando partilhares um dispositivo. São perfis locais, sem palavras-passe. Usa uma alcunha. Qualquer utilizador do mesmo navegador pode abri-los.
- Cada atividade é guardada no navegador em IndexedDB e localStorage, quando disponíveis. A aplicação não envia o histórico para o repositório. Os nomes usados para soletrar ficam em memória durante o exercício.
- Em **Guardar progresso**, escolhe **Guardar cópia** e guarda o JSON num local privado. O ficheiro inclui o nome do perfil, identificador e histórico. Não o publiques.
- Em navegadores compatíveis, **Escolher pasta** ativa uma cópia automática após cada atividade. Usa uma pasta dedicada e privada, que pode estar no teu serviço de sincronização. Se a permissão expirar, volta a ligar a pasta. O navegador tem de conseguir terminar a escrita.
- Para mudar de dispositivo sem conta, abre **Restaurar** e seleciona o JSON atualizado. A importação junta as atividades com o mesmo identificador de perfil. Evita editar a mesma cópia a partir de vários dispositivos em simultâneo.
- Limpar os dados do site, usar navegação privada ou perder o dispositivo pode apagar as duas cópias locais. Mantém sempre uma cópia externa atualizada. O armazenamento pertence à origem web, partilhada com outros sites no mesmo domínio GitHub Pages.

## Desenvolvimento

O diretório `docs/` é o site estático, servido pelo GitHub Pages a partir de `main`. Para testar, executa `python -m http.server 8000 --directory docs --bind 127.0.0.1` e abre http://127.0.0.1:8000/. Usa `npm test` com Node 22 ou superior.

Em localhost e 127.0.0.1 a aplicação usa os emuladores locais. Inicia-os com `firebase emulators:start --project demo-entre-gestos --only "auth,firestore"`. A biblioteca Firebase já está preparada para o navegador. Depois de alterar a versão ou as exportações, utiliza `npm ci` e `npm run bundle` para a atualizar. A configuração web em `docs/cloud-config.js` é pública. Nunca publiques chaves de serviço ou credenciais administrativas.

- `core.js` contém o catálogo, a agenda de revisões e o formato de cópia v1. Preserva os identificadores das aulas e testa migrações antes de alterar o formato.
- `storage.js` junta atividades pelo identificador único e trata das cópias externas.
- `cloud.js` gere a autenticação e a sincronização. Ao acrescentar aulas, atualiza também a lista em `firestore.rules`, testa a separação de contas e publica as regras antes da interface com `firebase deploy --only firestore:rules --project entre-gestos-lgp-dyzerds`.
- `topics.js` reúne os seis conjuntos de palavras, tarefas e ligações às aulas.
- `app.js` gere a navegação por fragmentos e as atividades. Os caminhos relativos permitem servir o projeto em subdiretórios.
- `pictures.js` identifica as imagens locais de A a Z. Mantém a ordem e confirma a correspondência visual em cada alteração.

### Créditos

Pormenores das 26 letras compostos com a fonte educativa LGP 2021, © Sandra Felix Santos, apresentada em [Material didático inclusivo, como fazer?](https://olimpiada.maredeciencia.eco.br/wp-content/uploads/2021/11/Material-Dida%CC%81tico-InclusivoComoFazer-030c1c91.pdf#page=15). O repositório inclui a composição gráfica das letras em PNG. Consulta o vídeo para confirmar o movimento, a perspetiva e eventuais variantes.

As [26 ilustrações do alfabeto manual](https://commons.wikimedia.org/wiki/Category:Portuguese_manual_alphabet) são do Secretariado Nacional para a Reabilitação e Integração das Pessoas com Deficiências, Gestuário da Língua Gestual Portuguesa, via Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). O site oculta as legendas por CSS. Os créditos na aplicação incluem ligações individuais aos ficheiros LGP a.jpg a LGP z.jpg. A ilustração de boas-vindas é decorativa e foi gerada com IA.

As demonstrações de [RTP Ensina](https://ensina.rtp.pt/artigo/dizer-o-abecedario-em-lingua-gestual/) e [Infopédia](https://www.infopedia.pt/dicionarios/lingua-gestual/Ol%C3%A1) são consultadas nos sites de origem. Licenças de [Lucide](docs/assets/lucide-license.txt) e [Plus Jakarta Sans](docs/assets/font-license.txt).

### Próximas etapas

Validar as pistas visuais e os exercícios com um docente surdo de LGP. Obter autorização para mostrar vídeos contextuais diretamente nas aulas. Testar a retenção com novos aprendentes e a recuperação de progresso em vários dispositivos antes de expandir o curso.
