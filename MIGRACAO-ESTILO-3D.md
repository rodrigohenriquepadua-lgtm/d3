# Migração do estilo de animação

## O que mudou
- O workflow principal deixou de chamar o renderizador Cairo para gerar o MP4 final.
- Foi adicionado `renderer3d/`, com composição Remotion em 1080 × 1920, 30 fps e 1.800 quadros.
- A cena agora usa ambiente 3D procedural (terreno, água, árvores, colinas, barcos, luz e névoa) e personagens 2D em planos que acompanham a câmera.
- Foram adicionados contornos escuros aos personagens e a elementos de cenário, materiais toon, texturas de aparência pintada, sombras e pequenos movimentos de câmera.
- Títulos, nomes, balões e cartões respeitam os tempos `em` e `ate` do YAML.
- Personagens continuam vindo de `novos_personagens`; expressões e gestos temporizados são aplicados quando definidos. Capacete, lança, queda, barco, rede, peixes e pedra têm suporte inicial.
- `prepare_3d.py` reaproveita a geração de voz e a mixagem existentes. Linha do tempo e áudio são normalizados juntos para 60 segundos.

## O que foi preservado
- `historias/*/cenas.yaml` e os roteiros existentes.
- Identidade e paleta básica dos personagens personalizados.
- Narração em português, geração de voz e mixagem do projeto anterior.
- O motor Python antigo (`engine/` e `render.py`) permanece no repositório como referência/compatibilidade, mas deixa de ser o renderizador principal do workflow.

## Limites desta primeira passagem
O novo motor é uma base 3D procedural para as duas histórias existentes, não uma cópia integral do projeto de referência. Recursos visuais muito específicos do motor antigo ainda podem precisar de adaptação individual; texturas pintadas de alta resolução, profundidade de campo avançada, efeitos de tinta completos e animações complexas de cada personagem são etapas de refinamento posteriores. O formato e a duração, porém, já ficam fixados em 9:16 e 60 segundos.
