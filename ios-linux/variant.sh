# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Pixel Vet har bara en variant.
#   . ios-linux/variant.sh [pixelvet]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-pixelvet}
case "$VARIANT" in
  pixelvet) APPNAMN=PixelVet; BUNDLE=io.eightbitcat.pixelvet; APPID=6849600421; NAMN="Pixel Vet"; SCHEMA=pixelvet ;;
  *) echo "okänd variant «$VARIANT» (pixelvet)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
