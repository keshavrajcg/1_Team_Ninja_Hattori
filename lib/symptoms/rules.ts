import type { Level } from '../types';

/**
 * Represents one symptom and the triage urgency level assigned to it.
 * Lower numbers mean higher urgency (1 = Critical, 4 = Mild).
 */
export interface SymptomRule {
  /** Normalized symptom name used for matching (e.g., "chest pain") */
  name: string;
  /** Human-readable display label for the UI (e.g., "Chest pain") */
  label: string;
  /** Triage level mapped to this symptom (1, 2, 3, or 4) */
  level: Level;
}

/**
 * Master list of supported symptoms grouped from most severe (L1) to mildest (L4).
 *
 * - Level 1 (Critical): chest pain, severe breathlessness, unconscious, heavy bleeding
 * - Level 2 (Urgent): high fever, fracture, moderate pain
 * - Level 3 (Semi-urgent): vomiting, persistent cough
 * - Level 4 (Mild): cold, mild headache, sore throat
 */
export const SYMPTOMS: readonly SymptomRule[] = [
  // L1 — Critical (immediate attention needed)
  { name: 'chest pain', label: 'Chest pain', level: 1 },
  { name: 'severe breathlessness', label: 'Severe breathlessness', level: 1 },
  { name: 'unconscious', label: 'Unconscious', level: 1 },
  { name: 'heavy bleeding', label: 'Heavy bleeding', level: 1 },

  // L2 — Urgent (needs prompt care)
  { name: 'high fever', label: 'High fever', level: 2 },
  { name: 'fracture', label: 'Fracture', level: 2 },
  { name: 'moderate pain', label: 'Moderate pain', level: 2 },

  // L3 — Semi-urgent (should be seen soon)
  { name: 'vomiting', label: 'Vomiting', level: 3 },
  { name: 'persistent cough', label: 'Persistent cough', level: 3 },

  // L4 — Mild (can safely wait longer)
  { name: 'cold', label: 'Cold', level: 4 },
  { name: 'mild headache', label: 'Mild headache', level: 4 },
  { name: 'sore throat', label: 'Sore throat', level: 4 },
];

/**
 * Fast lookup table from lowercase symptom name -> triage Level,
 * built directly from SYMPTOMS so the rules stay in one place.
 */
const SYMPTOM_LEVEL_LOOKUP = new Map<string, Level>(
  SYMPTOMS.map((symptom) => [symptom.name, symptom.level]),
);

/**
 * Determines the overall triage level for a patient based on their selected symptoms.
 *
 * - Picks the MOST SEVERE level among all matched symptoms (which is the lowest number,
 *   since L1 is more severe than L4).
 * - Defaults to Level 4 (Mild) if no symptoms are selected or none match the list.
 * - Matches symptom names case-insensitively and ignores extra leading/trailing spaces.
 */
export function assignLevel(selectedSymptoms: string[]): Level {
  // Start at the mildest level (L4) as the default
  let mostSevere: Level = 4;

  for (const rawSymptom of selectedSymptoms) {
    // Normalize input so "Chest Pain" or " chest pain " still matches "chest pain"
    const normalized = rawSymptom.trim().toLowerCase();
    const level = SYMPTOM_LEVEL_LOOKUP.get(normalized);

    if (level !== undefined && level < mostSevere) {
      mostSevere = level;

      // Level 1 is already the highest possible severity, so we can stop early
      if (mostSevere === 1) {
        return 1;
      }
    }
  }

  return mostSevere;
}
