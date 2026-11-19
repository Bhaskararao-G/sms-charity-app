// export default function Programs() {
//   const programs = [
//     {
//       title: "Food Distribution",
//       image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092",
//     },
//     {
//       title: "Education Support",
//       image: "https://images.unsplash.com/photo-1588072432836-e10032774350",
//     },
//     {
//       title: "Medical Aid",
//       image: "https://images.unsplash.com/photo-1584515933487-779824d29309",
//     },
//     {
//       title: "Blood Donation",
//       image: "https://images.unsplash.com/photo-1615461066841-6116e61058f4",
//     },
//     {
//       title: "Disaster Relief",
//       image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d",
//     },
//     {
//       title: "Environmental Projects",
//       image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6",
//     },
//     {
//       title: "Child Care",
//       image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9",
//     },
//     {
//       title: "Community Development",
//       image: "https://images.unsplash.com/photo-1521791136064-7986c2920216",
//     },
//     {
//       title: "Free Drinking Water",
//       image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285",
//     },
//   ];

//   return (
//     <section id="programs" className="home-section home-section--tinted" aria-labelledby="programs-title">
//       <div className="home-wrap">
//         <h2 id="programs-title">Our Programs</h2>
//         <div className="home-program-grid">
//           {programs.map((program) => (
//             <article key={program.title} className="home-program-card">
//               <img
//                 src={`${program.image}?auto=format&fit=crop&w=720&q=80`}
//                 alt=""
//                 loading="lazy"
//                 decoding="async"
//               />
//               <h3>{program.title}</h3>
//             </article>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }




import React, { useEffect, useState } from "react";
import publicService from "../../services/publicServices";


export default function Programs() {

  // States
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Default programs (fallback)
  const defaultPrograms = [
    {
      title: "Food Distribution",
      image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092",
    },
    {
      title: "Education Support",
      image: "https://images.unsplash.com/photo-1588072432836-e10032774350",
    },
    {
      title: "Medical Aid",
      image: "https://images.unsplash.com/photo-1584515933487-779824d29309",
    },
    {
      title: "Blood Donation",
      image: "https://images.unsplash.com/photo-1615461066841-6116e61058f4",
    },
    {
      title: "Disaster Relief",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d",
    },
    {
      title: "Environmental Projects",
      image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6",
    },
    {
      title: "Child Care",
      image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9",
    },
    {
      title: "Community Development",
      image: "https://images.unsplash.com/photo-1521791136064-7986c2920216",
    },
    {
      title: "Free Drinking Water",
      image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285",
    },
  ];

  // GET ALL PUBLIC PROGRAMS
  useEffect(() => {
    let isMounted = true;

    const fetchPrograms = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await publicService.getPrograms();

        // console.log("Programs API Response:", response);

        // Handle Axios response or direct API response
        const result = response?.data ?? response;

        // console.log("Programs API Result:", result);

        // Extract programs array
        const programsData = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.programs)
          ? result.programs
          : Array.isArray(result)
          ? result
          : [];

        if (result?.success === false) {
          throw new Error(
            result.message || "Failed to fetch programs"
          );
        }

        if (isMounted) {
          setPrograms(
            programsData.length > 0
              ? programsData
              : defaultPrograms
          );
        }

      } catch (err) {
        console.error("Fetch Programs Error:", err);

        if (isMounted) {
          setPrograms(defaultPrograms);

          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load programs."
          );
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPrograms();

    return () => {
      isMounted = false;
    };

  }, []);

  return (
    <section
      id="programs"
      className="home-section home-section--tinted"
      aria-labelledby="programs-title"
    >
      <div className="home-wrap">

        <h2 id="programs-title">Our Programs</h2>

        {/* Loading */}
        {loading && (
          <p className="text-center">
            Loading programs...
          </p>
        )}

        {/* Error */}
        {error && (
          <p className="text-center text-danger">
            {error}
          </p>
        )}

        {/* Programs */}
        {!loading && (
          <div className="home-program-grid">

            {programs.map((program, index) => (
              <article
                key={program._id || program.id || index}
                className="home-program-card"
              >
                <img
                  src={
                    program.image ||
                    program.imageUrl ||
                    program.photo
                  }
                  alt={program.title || program.programName || "Charity program"}
                  loading="lazy"
                  decoding="async"
                />

                <h3>
                  {program.title || program.programName}
                </h3>
              </article>
            ))}

          </div>
        )}

      </div>
    </section>
  );
}
