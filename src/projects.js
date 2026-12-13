export const projects = [
  ["hydrogen", "Solar to hydrogen", "How much more hydrogen can a larger solar array produce from the same electrolyser?"],
  ["heat-exchanger", "Heat exchanger design", "I compared shell-and-tube layouts to find the lowest-cost design that meets heat duty and pressure limits."],
  ["pump-pipe", "Pump and pipe selection", "I tested which pump and pipe combinations deliver the required flow without exceeding shaft power or risking cavitation."],
  ["steel", "Decarbonising steel", "I compared steelmaking routes under different constraints on clean electricity, hydrogen supply and existing infrastructure."],
];

export const projectPath = id => `/work/${id}/`;

export function projectIndex(pathname) {
  const path = pathname.replace(/\/(?:index\.html)?$/, "");
  return projects.findIndex(([id]) => path === "/work/" + id);
}
