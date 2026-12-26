set -eo pipefail
TT=tmp/pdfs/third
python "$TT/run.py" | tee "$TT/status"
gs -dSAFER -dBATCH -dNOPAUSE -dQUIET -sDEVICE=pdfwrite -dCompatibilityLevel=1.7 -dDetectDuplicateImages=true -dDownsampleColorImages=false -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dJPEGQ=95 -dEmbedAllFonts=true -dSubsetFonts=true -dPreserveAnnots=true -sOutputFile="$TT/delivery.pdf" "$TT/full.pdf"
ls -lh $TT/*.pdf
python "$TT/check.py" "$TT/delivery.pdf"
