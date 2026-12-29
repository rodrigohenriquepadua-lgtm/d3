# Testessss · Motor de animação 3D vertical

O projeto mantém as histórias em `historias/<nome>/cenas.yaml`, os personagens personalizados e a preparação de narração em Python. A renderização visual principal agora usa **Three.js + React Three Fiber + Remotion** para produzir personagens 2D em cenários 3D estilizados.

## Padrão de saída
- Duração final: **60 segundos** (a linha do tempo e o áudio são normalizados juntos).
- Formato: **9:16**, 1080 × 1920.
- Taxa: 30 fps, 1.800 quadros.
- Saída: `saida/<historia>/<historia>.mp4`.
- Áudio: narração em português e mixagem preparada pelo pipeline Python existente.
- Sem legendas automáticas de narração. Elementos narrativos já declarados no YAML (títulos, balões, nomes e cartões) continuam sendo considerados.

## Renderizar pelo GitHub
1. Envie o conteúdo do repositório para o GitHub.
2. Abra **Actions → Renderizar vídeo 3D**.
3. Use **Run workflow** e informe a pasta da história, por exemplo `pesca-maravilhosa` ou `davi-e-o-gigante`.
4. Ao concluir, baixe o MP4 em **Artifacts**.

Um `push` em `historias/**` também inicia a renderização automaticamente.

## Rodar localmente
Requisitos: Python 3.12, Node 20, FFmpeg e dependências de sistema do Cairo.

```bash
pip install -r requirements.txt
cd renderer3d
npm install
cd ..
python prepare_3d.py pesca-maravilhosa
cd renderer3d
npx remotion render src/index.tsx Short ../saida/pesca-maravilhosa/pesca-maravilhosa.mp4 --props='{"story":"pesca-maravilhosa"}' --codec h264 --crf 16
```

Veja também [MIGRACAO-ESTILO-3D.md](MIGRACAO-ESTILO-3D.md) para o registro das mudanças e dos limites desta primeira passagem.

## Estrutura
- `historias/`: roteiros, personagens e cenas em YAML. Mantém-se como fonte narrativa.
- `engine/` e `render.py`: motor anterior preservado como referência e compatibilidade.
- `prepare_3d.py`: gera a narração, sincroniza a linha do tempo em 60 s e prepara os dados para o renderer.
- `renderer3d/`: novo motor Three.js/Remotion, com cenários 3D, personagens 2D em planos billboard, luz, sombras e câmera animada.
- `.github/workflows/render.yml`: pipeline de renderização em nuvem.

## Nota sobre a migração
A primeira versão do novo motor já converte os campos centrais de cena, clima, personagens, títulos, balões, barcos e redes. Recursos específicos do antigo motor que ainda não tenham equivalente 3D continuam registrados no YAML e podem ser portados gradualmente sem reescrever as histórias.
