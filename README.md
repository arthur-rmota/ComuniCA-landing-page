# ComuniCA · Landing Page

Página de apresentação do [ComuniCA](https://comunica-28g.pages.dev/), aplicativo de comunicação aumentativa e alternativa (CAA). Conheça as funcionalidades por meio de prévias visuais, demonstrações de voz e animações tridimensionais.

![Prévia da landing page ComuniCA](docs/preview.png)

## Recursos da página

- Apresentação de cartões visuais, construtor de mensagens, frases rápidas, rotina, SOS, histórico e personalização.
- Smartphone em perspectiva 3D, parallax, cards interativos e animações de entrada durante a rolagem.
- Cena WebGL opcional com Three.js e alternativa em CSS caso a biblioteca não carregue.
- Demonstrações de voz em português com a Web Speech API.
- Layout responsivo, controle de pausa e respeito à preferência por movimento reduzido.

## Estrutura

```text
.
├── index.html                 # Estrutura, conteúdo e metadados
├── assets/
│   ├── css/
│   │   ├── landing.css        # Layout, componentes e responsividade
│   │   ├── palette.css        # Variantes de cor e alturas das ondas
│   │   └── motion.css         # Animações, 3D e movimento reduzido
│   ├── js/
│   │   ├── speech.js          # Síntese de voz e feedback
│   │   ├── motion.js          # Parallax, tilt e controle de movimento
│   │   └── scene.js           # Cena WebGL com Three.js
│   └── images/
│       ├── brand/             # Logo e favicon
│       └── pictograms/        # Imagens WebP e SVG
├── docs/
│   └── preview.png            # Prévia para este README
├── .gitignore
├── .nojekyll
└── README.md
```

## Executar localmente

Não há etapa de build, dependências npm nem necessidade de instalar frameworks. Abra `index.html` diretamente no navegador ou, preferencialmente, execute um servidor HTTP local na raiz do projeto:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000`. É necessário ter Python instalado apenas para esse comando.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie **o conteúdo da pasta deste projeto** para a raiz do repositório.
2. Abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch `main` (ou a branch utilizada) e a pasta `/ (root)`; salve.
5. Acesse o endereço de publicação exibido pelo GitHub Pages quando o deploy terminar.

Os caminhos relativos em `index.html` permitem publicar também em um subdiretório. O arquivo `.nojekyll` mantém a publicação como site estático.

## Manutenção

| Alteração | Arquivo |
| --- | --- |
| Textos, links e conteúdo das seções | `index.html` |
| Cores gerais, tipografia, layout e tamanhos | `assets/css/landing.css` |
| Cores dos cartões | `assets/css/palette.css` |
| Perspectiva, transições e keyframes | `assets/css/motion.css` |
| Parallax, pausa e preferência de movimento | `assets/js/motion.js` |
| Objetos, materiais e câmera 3D | `assets/js/scene.js` |
| Reprodução de mensagens | `assets/js/speech.js` |
| Logo e pictogramas | `assets/images/` |

### Dependências e comportamento

O HTML carrega os scripts com `defer`, preservando sua ordem. `motion.js` disponibiliza o estado de movimento para `scene.js` por meio de `window.comunicaMotion` e do evento `comunica:motion`.

A versão **0.160.1** do Three.js é importada sob demanda do jsDelivr. A cena WebGL requer conexão para esse carregamento e suporte a WebGL2. Se estiver indisponível, os efeitos CSS permanecem. A voz depende das capacidades e vozes instaladas no navegador/dispositivo.

A página é uma apresentação independente, não uma cópia funcional do aplicativo. As telas são ilustrativas e o SOS demonstrado apenas reproduz mensagens, sem acionar serviços de emergência.

## Projeto original

- [Abrir o aplicativo ComuniCA](https://comunica-28g.pages.dev/)
- [Repositório do aplicativo](https://github.com/arthur-rmota/ComuniCA)

Os elementos visuais foram preservados da versão Motion fornecida. Esta reorganização não estabelece uma nova licença para os recursos originais.
