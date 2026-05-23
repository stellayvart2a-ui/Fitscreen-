# 🏋️ FitScreen - Gagne ton temps d'écran

## Description

FitScreen est une application de gestion du temps d'écran innovante qui encourage l'activité physique. Au lieu de simplement bloquer l'accès, FitScreen vous met au défi de faire de l'exercice pour débloquer votre temps d'écran.

**Concept**: Votre temps d'écran est épuisé? Fais du sport pour le regagner!

## 🎮 Fonctionnalités

### Exercices Supportés
1. **💪 Pompes** - 5 minutes gagnées par répétition
2. **🦾 Abdos** - 4 minutes gagnées par répétition  
3. **🏋️ Tractions** - 5 minutes gagnées par répétition
4. **🏃 Course/Marche** - 10 minutes gagnées par km

### Détection Intelligente
- 📹 **Détection de mouvement par caméra** - Reconnaissance des répétitions via analyse vidéo en temps réel
- 📍 **Suivi GPS** - Mesure précise de la distance parcourue pendant la course/marche
- 📱 **Retours haptiques** - Vibrations pour confirmer les répétitions

### Interface Utilisateur
- 🎯 Écran de verrouillage avec sélection d'exercice
- 📊 Barre de progression en temps réel
- ⏱️ Compteur des minutes gagnées
- 🎉 Écran de déverrouillage avec compte à rebours
- 🔄 Changement rapide entre exercices

## 🚀 Comment Utiliser

1. **Ouvrez l'app** - Vous verrez l'écran de verrouillage
2. **Sélectionnez un exercice** - Choisissez parmi les 4 options disponibles
3. **Commencez l'exercice** - Cliquez sur "COMMENCER L'EXERCICE"
4. **Faites vos répétitions**:
   - Pour les exercices de reps (pompes, abdos, tractions): effectuez les mouvements face à la caméra
   - Pour la course/marche: activez le GPS et commencez à bouger
5. **Débloquez** - Une fois le nombre de reps/km requis atteint, cliquez sur "DÉBLOQUER"
6. **Profitez** - Utilisez votre temps d'écran gagné!

## 🔧 Spécifications Techniques

### Permissions Requises
- `camera` - Pour la détection de mouvement par vidéo
- `geolocation` - Pour le suivi GPS de la course/marche
- `vibration` - Pour les retours haptiques

### Détection de Mouvement
L'algorithme compare les frames vidéo successifs pour détecter:
- Les changements de pixels (seuil: 30)
- Les transitions entre positions (bas/haut pour les exercices)
- Un délai de refroidissement (15 frames) pour éviter les doubles comptages

### Calcul de Distance GPS
Utilise la formule de Haversine pour calculer avec précision la distance entre deux coordonnées géographiques.

## 💾 État de l'Application

L'app maintient un état global incluant:
- L'écran actuel
- L'exercice sélectionné
- Le nombre de répétitions/distance
- Les minutes gagnées
- Les données de la caméra et du GPS
- Le compte à rebours du temps déverrouillé

## 📱 Responsive Design

- Optimisé pour les appareils mobiles
- Interface fullscreen
- Adaptée aux différentes tailles d'écran
- Support du mode portrait et paysage

## 🎨 Design

- **Thème sombre** pour réduire la fatigue oculaire
- **Accents verts** (#4ecb71) pour les éléments positifs
- **Accents rouges** (#ff6b6b) pour les alertes
- **Animations fluides** pour une meilleure UX

## 🌐 Langue

L'app est complètement en **français** 🇫🇷

## ⚙️ Configuration des Exercices

Chaque exercice peut être configuré dans le fichier `app.js`:

```javascript
const EXERCISES = {
    exerciseName: {
        name: 'Nom Affichage',
        emoji: '😊',
        minutesPerRep: 5,        // ou minutesPerKm pour la course
        repsToUnlock: 10,        // reps/km requis pour débloquer
        mode: 'reps',            // ou 'distance'
        unit: 'répétitions'      // ou 'kilomètres'
    }
};
```

## 📝 License

Libre d'utilisation et de modification.

## 🏆 Motivation

FitScreen transforme la gestion du temps d'écran en un défi motivant pour l'activité physique. Plus tu boges, plus tu gaines de temps!

---

**Fait avec 💚 pour encourager un mode de vie plus actif**
