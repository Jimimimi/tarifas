#!/bin/zsh
R=/private/tmp/claude-501/s/837929238176/scratchpad/photo/raw; mkdir -p $R; UA="Mozilla/5.0"
ph=(asphalt_02 aerial_asphalt_01 concrete_pavement_02 concrete_pavement granite_tile_04 withered_grass leafy_grass forest_ground_04 marble_cliff_01 concrete_floor_02 white_stucco beige_wall_002 concrete_wall_003 concrete_wall_008 marble_01 clay_roof_tiles_02 concrete_floor_worn_001 damaged_plaster painted_metal_shutter worn_shutter wood_cabinet_worn_long bark_brown_02 japanese_hackberry_bark)
ac=(Asphalt022 Asphalt031 Asphalt015 Plaster001 PaintedPlaster017 Marble012 Travertine003 Granite002A Concrete034 PavingStones136 LeafSet022 LeafSet024 LeafSet030 LeafSet018 Marble016)
{ for a in $ph; do mkdir -p $R/$a; for m in diff nor_gl arm disp; do echo "$R/$a/$m.jpg https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/$a/${a}_${m}_1k.jpg"; done; done
  for a in $ac; do mkdir -p $R/$a; echo "$R/$a/a.zip https://ambientcg.com/get?file=${a}_1K-JPG.zip"; done
  mkdir -p $R/sky; echo "$R/sky/k48.hdr https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/kloofendal_48d_partly_cloudy_puresky_4k.hdr"; echo "$R/sky/k48.jpg https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/kloofendal_48d_partly_cloudy_puresky.jpg"
} | xargs -P 8 -L 1 zsh -c '[[ -s $0 ]] || curl -sfL -m 200 -A "Mozilla/5.0" -o "$0" "$1" || echo "FAIL $1"'
for a in $ac; do (cd $R/$a && unzip -oqj a.zip '*.jpg' '*.png' 2>/dev/null; ls | tr '\n' ' '; echo); done
du -sh $R
