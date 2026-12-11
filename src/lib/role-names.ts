import { normalizeDepartment } from "./team-groups";

/**
 * English names of the roles typed in Polish in the admin panel (mostly older seasons). Role names are not
 * translated in the panel, so on /en these are swapped in; every other role is shown as typed.
 */
const ENGLISH_ROLES: Record<string, string> = {
  "opiekun naukowy": "Academic Supervisor",
  "opiekunka naukowa": "Academic Supervisor",
  "konstruktor ergonomii kierowcy": "Driver Ergonomics Designer",
  "konstruktor monocoque": "Monocoque Designer",
  "konstruktor przedniego skrzydła": "Front Wing Designer",
  "konstruktor przepustnicy": "Throttle Designer",
  "konstruktor sekcji bocznych": "Sidepod Designer",
  "konstruktor stabilizatora poprzecznego": "Anti-roll Bar Designer",
  "konstruktor systemu pushrod": "Pushrod System Designer",
  "konstruktor tylnego skrzydła": "Rear Wing Designer",
  "konstruktor układu chłodzenia": "Cooling System Designer",
  "konstruktor układu dolotowego": "Intake System Designer",
  "konstruktor układu pushrod&rocker": "Pushrod & Rocker Designer",
  "lider działu aerodynamics": "Aerodynamics Department Leader",
  "lider działu autonomii": "Autonomous Department Leader",
  "lider działu composites": "Composites Department Leader",
  "lider działu elektroniki": "Electronics Department Leader",
  "lider działu marketing&management":
    "Marketing & Management Department Leader",
  "lider działu marketingu": "Marketing Department Leader",
  "lider działu marketingu i zarządzania":
    "Marketing & Management Department Leader",
  "lider działu napędu": "Powertrain Department Leader",
  "lider działu software": "Software Department Leader",
  programista: "Software Developer",
  "programista percepcji lidaru": "LiDAR Perception Developer",
  "programista systemu estymacji ruchu": "State Estimation Developer",
  "programista systemów percepcji": "Perception Systems Developer",
  "programista telemetrii": "Telemetry Developer",
  "projektant elektroniki": "Electronics Designer",
  "projektant układów elektronicznych": "Electronic Circuits Designer",
  "projektant wiązki elektrycznej": "Wiring Harness Designer",
  "specjalista ds. wiazki elektrycznej": "Wiring Harness Specialist",
  "specjalista ds. wiązki elektrycznej": "Wiring Harness Specialist",
};

/** The role as shown in this locale: on /en a Polish role from the list above becomes English. */
export function roleForLocale(role: string, locale: string): string {
  if (locale !== "en") {
    return role;
  }
  return ENGLISH_ROLES[normalizeDepartment(role)] ?? role;
}
