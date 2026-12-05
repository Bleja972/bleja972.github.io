# Aperçus PDF : descriptions ALT

Le fichier `pdf-preview-alt.json` conserve les descriptions éditoriales par URL WebP exacte. Après toute génération d’aperçus, exécuter depuis la racine `python3 scripts/restore_pdf_preview_alt.py`, puis `python3 scripts/restore_pdf_preview_alt.py --check`. Ajouter les descriptions des nouveaux aperçus au référentiel ; ne pas remplacer les descriptions existantes par des libellés génériques. Les entrées initiales sont françaises. Les autres langues peuvent être ajoutées avec leurs propres chemins d’images. Le script ne modifie ni les liens, ni les images, ni les sitemaps.

Le générateur `scripts/render_printable_previews.py` applique désormais le référentiel directement lors de chaque rendu et conserve également les descriptions personnalisées des aperçus inchangés. La restauration manuelle reste utile pour les fiches pédagogiques hors du périmètre du générateur.
