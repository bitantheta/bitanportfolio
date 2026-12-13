import "./Leadership.css";

const periods = [
  ["2025", [
    ["JUMUN", "Chargé d’Affaires", "jumun-25-charge-affairs"],
    ["VOXPOP", "Treasurer", "voxpop-25-treasurer"],
  ]],
  ["2024", [
    ["JUMUN", "OC Finance", "jumun-24-oc-finance"],
    ["VOXPOP", "Director (Finance)", "voxpop-24-director-finance"],
    ["INTRAMUN", "Finance Officer", "intramun-24-finance-officer"],
  ]],
  ["School", [
    ["DPS Ruby Park", "House Captain · XII", "dps-house-captain"],
    ["DPS Ruby Park", "Vice Head Boy · XI", "dps-vice-head-boy"],
  ]],
];

export default function Leadership({ assetUrl }) {
  return (
    <section id="leadership" aria-labelledby="leadership-title">
      <h2 id="leadership-title">Leadership<span>.</span></h2>
      <div className="leadership-periods">
        {periods.map(([period, roles]) => (
          <div key={period}>
            <h3>{period}</h3>
            <ul>
              {roles.map(([org, role, file]) => (
                <li key={file}>
                  <picture className={org === "VOXPOP" ? "voxpop-mark" : ""}>
                    <source type="image/avif" srcSet={assetUrl("leadership/" + file + "-600.avif")} />
                    <img loading="lazy" decoding="async" src={assetUrl("leadership/" + file + "-600.webp")} alt="" />
                  </picture>
                  <div><strong>{role}</strong><span>{org}</span></div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
