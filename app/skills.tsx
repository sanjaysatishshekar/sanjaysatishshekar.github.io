import data from "./Skills_data";

const categories = [
  { label: "Languages", items: data.languages },
  { label: "Framework", items: data.frameworks },
  { label: "Databases", items: data.databases },
  { label: "Others", items: data.others },
];

export default function Skills() {
  return (
    <section className="section skills" id="skills">
      <div className="section__title">
        <span>03</span>
        <h2>Skills</h2>
      </div>
      <div className="section__content">
        <div className="skillz">
          {categories.map((category) => (
            <div className="skillz__category" key={category.label}>
              <div className="skillz__category__label">{category.label}</div>
              <ul>
                {category.items.map((item: string) => (
                  <li className="skillz__category__item" key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
