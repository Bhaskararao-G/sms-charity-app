// import { useInView, useReducedMotion } from "framer-motion";
// import { useEffect, useRef, useState } from "react";
// import data from "../../data/charityData.json";
// import publicService from "../../services/publicServices";

// const metrics = [
//   { label: "Lives Helped", value: data.impact.livesHelped, suffix: "+" },
//   { label: "Children Educated", value: data.impact.childrenEducated },
//   { label: "Programs", value: data.impact.projects },
//   { label: "Members", value: data.impact.volunteers },
// ];

// const numberFormat = new Intl.NumberFormat("en-IN");

// function Counter({ value, suffix = "", animate }) {
//   const [count, setCount] = useState(value);

//   useEffect(() => {
//     if (!animate) return;

//     const start = performance.now();
//     let frame = requestAnimationFrame(function update(now) {
//       const progress = Math.min((now - start) / 900, 1);
//       setCount(Math.round(progress * value));

//       if (progress < 1) frame = requestAnimationFrame(update);
//     });

//     return () => cancelAnimationFrame(frame);
//   }, [animate, value]);

//   return (
//     <>
//       {numberFormat.format(animate ? count : value)}
//       {suffix}
//     </>
//   );
// }

// export default function Impact() {
//   const metricsRef = useRef(null);
//   const isInView = useInView(metricsRef, { once: true, amount: 0.3 });
//   const reducedMotion = useReducedMotion();

//   const [impact, setImpact] = useState({
//     programs: 0,
//     members: 0,
//   });

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Fetch impact statistics from API

//   useEffect(() => {
//     let mounted = true;

//     const fetchImpact = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await publicService.getImpact();

//         console.log("Impact API Response:", response);

//         if (!response.success) {
//           throw new Error(
//             response.message || "Unable to load impact statistics",
//           );
//         }

//         if (mounted) {
//           setImpact({
//             programs: Number(response?.data?.programs) || 0,
//             members: Number(response?.data?.members) || 0,
//           });
//         }
//       } catch (err) {
//         console.error("Impact API Error:", err);

//         if (mounted) {
//           setError(err.message || "Unable to load impact statistics.");
//         }
//       } finally {
//         if (mounted) {
//           setLoading(false);
//         }
//       }
//     };

//     fetchImpact();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   return (
//     <section
//       id="impact"
//       className="home-section home-impact"
//       aria-labelledby="impact-title"
//     >
//       <div className="home-wrap">
//         <h2 id="impact-title">Our Impact</h2>
//         <dl ref={metricsRef} className="home-impact__grid">
//           {metrics.map(({ label, value, suffix }) => (
//             <div key={label}>
//               <dt>{label}</dt>
//               <dd>
//                 <Counter
//                   value={value}
//                   suffix={suffix}
//                   animate={isInView && !reducedMotion}
//                 />
//               </dd>
//             </div>
//           ))}
//         </dl>
//       </div>
//     </section>
//   );
// }




import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import data from "../../data/charityData.json";
import publicService from "../../services/publicServices";

// Number formatting
const numberFormat = new Intl.NumberFormat("en-IN");

// Counter Component
function Counter({ value = 0, suffix = "", animate = false }) {
  const [count, setCount] = useState(value);

  useEffect(() => {
    if (!animate) {
      setCount(value);
      return;
    }

    const start = performance.now();
    const duration = 900;
    let frame;

    const update = (now) => {
      const progress = Math.min((now - start) / duration, 1);

      setCount(Math.round(progress * value));

      if (progress < 1) {
        frame = requestAnimationFrame(update);
      }
    };

    frame = requestAnimationFrame(update);

    return () => cancelAnimationFrame(frame);
  }, [animate, value]);

  return (
    <>
      {numberFormat.format(count)}
      {suffix}
    </>
  );
}

// Impact Component
export default function Impact() {
  const metricsRef = useRef(null);

  const isInView = useInView(metricsRef, {
    once: true,
    amount: 0.3,
  });

  const reducedMotion = useReducedMotion();
  const animate = isInView && !reducedMotion;

  // API statistics
  const [impact, setImpact] = useState({
    programs: 120,
    members: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch impact statistics
  useEffect(() => {
    let stats = true;

    const fetchImpact = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await publicService.getImpact();


        // Supports both Axios response and direct API response
        const dataresponse=response?.data ?? response;

        if (dataresponse?.success === false) {
          throw new Error(
            dataresponse.message || "Unable to load impact statistics"
          );
        }

        // Support { success: true, data: {...} }
        // and { success: true, programs: ..., members: ... }
        const impactData = dataresponse?.data ?? dataresponse;

        if (stats) {
          setImpact({
            programs: Number(impactData?.programs) || 0,
            members: Number(impactData?.members) || 0,
          });
        }
      } catch (err) {
        console.error("Impact API Error:", err);

        if (stats) {
          setError(
            err.message || "Unable to load impact statistics."
          );
        }
      } finally {
        if (stats) {
          setLoading(false);
        }
      }
    };

    fetchImpact();

    return () => {
      stats = false;
    };
  }, []);

  // Static JSON + dynamic API values
  const metrics = [
    {
      label: "Lives Helped",
      value: Number(data.impact.livesHelped) || 0,
      suffix: "+",
    },
    {
      label: "Children Educated",
      value: Number(data.impact.childrenEducated) || 0,
    },
    {
      label: "Programs",
      value: impact.programs,
    },
    {
      label: "Members",
      value: impact.members,
    },
  ];

  return (
    <section
      id="impact"
      className="home-section home-impact"
      aria-labelledby="impact-title"
    >
      <div className="home-wrap">
        <h2 id="impact-title">Our Impact</h2>

        {error && (
          <p role="alert" className="home-impact__error">
            {error}
          </p>
        )}

        <dl
          ref={metricsRef}
          className="home-impact__grid"
          aria-busy={loading}
        >
          {metrics.map(({ label, value, suffix = "" }) => (
            <div key={label}>
              <dt>{label}</dt>

              <dd>
                <Counter
                  value={value}
                  suffix={suffix}
                  animate={animate}
                />
              </dd>
            </div>
          ))}
        </dl>

        {loading && (
          <p aria-live="polite">
            Loading impact statistics...
          </p>
        )}
      </div>
    </section>
  );
}




