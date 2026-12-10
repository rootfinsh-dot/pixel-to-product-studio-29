# Roadmap

- [x] Étape 1 du générateur BTP/TP/ferroviaire : cadrage, six parties, versions et référentiel normatif sourcé (fondations uniquement, aucun nouvel écran).
- [x] Vérifier les règles de traçabilité (15 nouveaux tests), les droits et politiques des nouvelles tables, la compilation et l’accès accueil/tarifs. Isolation entre deux comptes non testée en conditions réelles.

- [x] Document system (upload, type detection, preview)
- [x] AI Assistant (reads project documents, quick actions)
- [x] PDF report export in French (per answer + full project)
- [x] Project management page with saved documents and reports (accounts)
- [ ] Correct PDF margins, page breaks and long-table layout; verify exported reports.
- [ ] Fiabiliser la détection documentaire et ajouter des tests.
- [ ] Borner les requêtes IA et afficher leurs erreurs françaises.
- [ ] Fiabiliser le nettoyage du stockage à la suppression d’un projet.
- [ ] Rendre les aperçus, rapports et dépôt accessibles au clavier.
- [ ] Conserver les conversations par projet dans Lovable Cloud.
- [ ] Corriger la dépendance PDF signalée vulnérable et vérifier les parcours.

- [x] Rétablir Tarifs et le lien depuis les projets, créer et protéger les abonnements, configurer les comptes de paiement.
- [x] Corriger les sept constats sélectionnés : retours de paiement sans effet, accès propriétaire, contexte IA non fiable et quotas mensuels serveur.
- [x] Corriger uniquement les deux alertes de destinations PayPal : origines exactes autorisées, refus avant création et tests de régression.
- [ ] Vérification automatique PayPal : attente d’une intégration fournisseur authentifiée avant activation des abonnements payants.
- [ ] Paiement automatique RedotPay : attente de véritables identifiants marchands et d’une API documentée (l’UID seul ne suffit pas).
