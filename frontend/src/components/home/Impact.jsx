import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import data from "../../data/charityData.json";

const metrics = [
  { label: "Lives Helped", value: data.impact.livesHelped, suffix: "+" },
  { label: "Children Educated", value: data.impact.childrenEducated },
  { label: "Programs", value: data.impact.projects },
  { label: "Volunteers", value: data.impact.volunteers },
];

const numberFormat = new Intl.NumberFormat("en-IN");

function Counter({ value, suffix = "", animate }) {
  const [count, setCount] = useState(value);

  useEffect(() => {
    if (!animate) return;

    const start = performance.now();
    let frame = requestAnimationFrame(function update(now) {
      const progress = Math.min((now - start) / 900, 1);
      setCount(Math.round(progress * value));

      if (progress < 1) frame = requestAnimationFrame(update);
    });

    return () => cancelAnimationFrame(frame);
  }, [animate, value]);

  return <>{numberFormat.format(animate ? count : value)}{suffix}</>;
}

export default function Impact() {
  const metricsRef = useRef(null);
  const isInView = useInView(metricsRef, { once: true, amount: 0.3 });
  const reducedMotion = useReducedMotion();

  return (
    <section id="impact" className="home-section home-impact" aria-labelledby="impact-title">
      <div className="home-wrap">
        <h2 id="impact-title">Our Impact</h2>
        <dl ref={metricsRef} className="home-impact__grid">
          {metrics.map(({ label, value, suffix }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <Counter value={value} suffix={suffix} animate={isInView && !reducedMotion} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
