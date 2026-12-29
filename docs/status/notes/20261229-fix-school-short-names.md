# School short names (2026-12-29)

Branch `fix/school-short-names` · Issue: none (follows CT-02, #4) · Agent: Claude Code

- `school-aliases.json` has the short names of all public universities and technical universities, checked against
  `schools.json` and the universities' own sites or the news. "umat" now finds University of Mines and Technology.
- Migration `20261229200000_add_school_aliases` adds them to schools already in the database.
- The mock schools now include every public university (27 schools).

**Gotchas**
- The seed skips existing schools. A new alias needs a line in the JSON **and** a new migration; a test checks both.
- Parliament renamed three universities in December 2025 (AAMUSTED, CKT-UTAS, SDD-UBIDS). `schools.json` still has the
  old names; the new short names (`usted`, `utas`, `ubids`) work.
