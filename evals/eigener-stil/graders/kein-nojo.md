---
type: regex
pattern: '--n-|n-glass|n-card|#1c1c1e|#f2f2f4|#75b8ff'
flags: i
match: not_contains
target: { source: file, path: entwurf.html }
---
