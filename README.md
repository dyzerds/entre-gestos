# Entre Gestos

[Aprender Língua Gestual Portuguesa](https://dyzerds.github.io/entre-gestos/)

Uma introdução à LGP para quem lê português europeu. O percurso tem 29 aulas, incluindo seis cenários de conversa. Os exercícios são de iniciação e ainda não foram validados por um docente surdo de LGP.

## Praticar com vídeo

- [Vocabulário](https://dyzerds.github.io/entre-gestos/#vocabulario) permite procurar 90 gestos por palavra ou tema. Usa **Guardar** para os treinar em **Rever**. **Copiar ligação** cria um endereço para o gesto, sem incluir dados do perfil.
- [Conversas](https://dyzerds.github.io/entre-gestos/#conversas) apresenta 24 intervenções gravadas em LGP. Escolhe uma resposta em português e experimenta comunicá-la em gestos. **Trocar de papel** permite fazer a pergunta ou o pedido antes de ver o exemplo. As alternativas escritas são exercícios de compreensão criados para a aplicação. A prática em gestos é de autoavaliação.
- **Espelho** permite comparar movimentos com o vídeo em navegadores com acesso à câmara. A aplicação só pede a câmara ao escolheres **Ligar câmara**, sem pedir o microfone. A pré-visualização é local, sem gravação, envio de imagens ou avaliação automática. Fecha o espelho, muda de separador ou sai da atividade para desligar a câmara.
- [Cinco gestos surpresa](https://dyzerds.github.io/entre-gestos/#treino) sorteia palavras do vocabulário. Tenta recordar cada gesto, compara-o com o vídeo e volta a praticar os mais difíceis.

A conclusão das aulas e os gestos guardados acompanham a conta. As tentativas de uma conversa e a posição dentro de uma prática são temporárias. As aulas temáticas gerais têm sugestões de palavras que podem não aparecer nos vídeos. Nos temas com vídeos individuais, cada palavra tem uma demonstração própria.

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
- `topics.js` reúne os temas e as tarefas. `videos.js` associa os temas e os gestos a vídeos. Os identificadores de vídeo dos favoritos também constam nas regras. Preserva os identificadores em uso em cópias antigas ao atualizar o catálogo.
- `scenes.js` contém as intervenções, os exercícios e as opções de resposta. A primeira opção é a correta e a interface baralha a ordem.
- `app.js` gere a navegação por fragmentos e as atividades. Os caminhos relativos permitem servir o projeto em subdiretórios.
- `pictures.js` identifica as imagens locais de A a Z. Mantém a ordem e confirma a correspondência visual em cada alteração.

### Créditos

Pormenores das 26 letras compostos com a fonte educativa LGP 2021, © Sandra Felix Santos, apresentada em [Material didático inclusivo, como fazer?](https://olimpiada.maredeciencia.eco.br/wp-content/uploads/2021/11/Material-Dida%CC%81tico-InclusivoComoFazer-030c1c91.pdf#page=15). O repositório inclui a composição gráfica das letras em PNG. Consulta o vídeo para confirmar o movimento, a perspetiva e eventuais variantes.

As [26 ilustrações do alfabeto manual](https://commons.wikimedia.org/wiki/Category:Portuguese_manual_alphabet) são do Secretariado Nacional para a Reabilitação e Integração das Pessoas com Deficiências, Gestuário da Língua Gestual Portuguesa, via Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). O site oculta as legendas por CSS. Os créditos na aplicação incluem ligações individuais aos ficheiros LGP a.jpg a LGP z.jpg. A ilustração de boas-vindas é decorativa e foi gerada com IA.

Os vídeos pertencem aos canais originais. A aplicação utiliza o leitor incorporado do YouTube em modo de privacidade melhorada. Abrir uma página com vídeo estabelece ligação ao YouTube e a reprodução requer acesso à internet. Se um vídeo não carregar, experimenta a ligação ao canal por baixo do leitor. Os vídeos não são copiados para o repositório.

Os gestos e as intervenções do [Projeto REDES](https://projetoredes.org/?page_id=384) incluem materiais de [Frequência Bilingue Precoce](https://projetoredes.org/?page_id=7026). As aulas incluem ainda vídeos de [OuVer-te Crescer](https://www.youtube.com/@ouver-tecrescer8565), [Família Acessível](https://www.youtube.com/watch?v=7IZTGaKVCjw) e [A Portuguese in Canada](https://www.youtube.com/watch?v=zhYGb1M4SDQ). Referências complementares em [RTP Ensina](https://ensina.rtp.pt/) e [Infopédia](https://www.infopedia.pt/dicionarios/lingua-gestual/Ol%C3%A1). Licenças de [Lucide](docs/assets/lucide-license.txt) e [Plus Jakarta Sans](docs/assets/font-license.txt).

### Próximas etapas

Validar as pistas visuais e os exercícios com um docente surdo de LGP. Rever periodicamente a disponibilidade dos vídeos e testar a retenção com novos aprendentes.
