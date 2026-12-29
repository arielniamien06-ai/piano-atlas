# Piano Atlas — version 2.1 — iPhone
PWA statique d'entraînement pour pianistes. 66 leçons originales, 8 modules, 9 types d'exercices, progression locale et sauvegardes JSON. Aucun compte, serveur d'application ou API payante. Les fichiers de ce dossier sont directement publiables.

## Hébergement GitHub Pages (gratuit, dépôt public)
1. Décompresser le ZIP dans Fichiers sur iPhone (ou sur ordinateur). Ne pas téléverser le ZIP seul.
2. Sur https://github.com/new, créer un dépôt public appelé piano-atlas. Initialiser avec un README si nécessaire.
3. Dans Code > Add file > Upload files, sélectionner et téléverser les fichiers extraits (pas le dossier lui-même). Le fichier index.html doit se trouver à la racine du dépôt. Si README.md existe déjà, remplacer son contenu ou omettre le conflit. Les fichiers MP3 sont tous nécessaires. Commit changes.
4. Settings > Pages > Build and deployment > Deploy from a branch > main > / (root) > Save. Attendre la publication. Le lien figure sous Pages.
5. Ouvrir https://VOTRE-PSEUDO.github.io/piano-atlas/ dans Safari. Après le premier chargement en ligne, vérifier le statut hors ligne dans Profil, puis tester le mode avion. Ajouter à l'écran d'accueil avec le menu Partager.
6. Partager l'adresse obtenue : les amis n'ont pas besoin de compte ChatGPT ou GitHub.
Les menus mobiles peuvent nécessiter « Version pour ordinateur » dans Safari. GitHub Pages reste soumis aux conditions et limites de GitHub.
Documentation officielle : https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Lancement local pour développement
Dans le dossier extrait, lancer `python3 -m http.server 8000`, puis ouvrir http://localhost:8000. Un serveur est nécessaire en développement pour le service worker ; en production, un hébergeur statique HTTPS suffit, sans backend.

## iPhone et orientation
L’interface tient compte des marges de sécurité de l’écran (Dynamic Island et indicateur d’accueil). Le piano affiche une octave en portrait avec des commandes de changement de registre et jusqu’à deux octaves en paysage. La dictée et les corrections permettent de changer de registre sans perdre la réponse. Déverrouiller la rotation dans le Centre de contrôle pour passer en paysage. En cas de mise à jour, fermer et rouvrir l’application en ligne.

## Données
La clé localStorage précédente est conservée. Les sauvegardes JSON exportées depuis le profil sont portables entre origines (ex. ChatGPT Site et GitHub Pages). Une restauration remplace les données de l'appareil après confirmation. Les données restent dans le navigateur ; elles peuvent disparaître si les données de navigation sont effacées ou si iOS purge le stockage. Faire régulièrement un export.

## Fichiers
- index.html, style.css : interface responsive
- curriculum.js : catalogue et générateurs aléatoires (notes, intervalles, accords, renversements, progressions, gammes, lecture, rythme, dictée)
- audio.js : moteur Web Audio avec échantillons MP3 intégrés, repli synthétique si un échantillon ne se charge pas
- app.js : interface, progression, correction, sauvegarde et révision
- sw.js, manifest.webmanifest, icônes : PWA
- piano-*.mp3 : échantillons individuels, transposition maximale de quelques demi-tons dans la tessiture principale
- TimGM6mb.sf2, generate_samples.py, SOUND-LICENSE.txt, GPL-2.txt : source, outil de rendu et licence des échantillons.
Les échantillons de piano sont dérivés de TimGM6mb (Tim Brechbill et David Bolton), distribué sous GPL-2. Le fichier SoundFont original et sa licence sont inclus. Ce n'est pas une banque de studio haut de gamme. Les exercices sont générés algorithmiquement et n'utilisent aucune mélodie commerciale.
