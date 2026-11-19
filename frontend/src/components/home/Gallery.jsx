// const photos = [
//   { id: "1600891964599-f61ba0e24092", alt: "A meal served at a table" },
//   { id: "1588072432836-e10032774350", alt: "A classroom with rows of desks" },
//   { id: "1584515933487-779824d29309", alt: "A healthcare worker with a patient" },
//   { id: "1509099836639-18ba1795216d", alt: "Children together outdoors" },
//   { id: "1522202176988-66273c2fd55f", alt: "A group working together at a table" },
//   { id: "1503454537195-1dcabb73ffb9", alt: "A child smiling outdoors" },
//   { id: "1501004318641-b39e6451bec6", alt: "Green plants" },
//   { id: "1593113598332-cd288d649433", alt: "Volunteers at a community event" },
//   { id: "1500530855697-b586d89ba3ee", alt: "An open landscape" },
// ];

// export default function Gallery() {
//   return (
//     <section id="gallery" className="home-section home-section--tinted" aria-labelledby="gallery-title">
//       <div className="home-wrap">
//         <h2 id="gallery-title">Gallery</h2>
//         <ul className="home-gallery" tabIndex={0} aria-label="Gallery photos">
//           {photos.map(({ id, alt }) => (
//             <li key={id}>
//               <img
//                 src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=720&q=80`}
//                 alt={alt}
//                 loading="lazy"
//                 decoding="async"
//               />
//             </li>
//           ))}
//         </ul>
//       </div>
//     </section>
//   );
// }



import{ useEffect, useState } from "react";
import publicService from "../../services/publicServices";


// Default gallery images
const defaultPrograms = [
  {
    _id: "1",
    image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=720&q=80",
    title: "Food Distribution",
    alt: "A meal served at a table",
  },
  {
    _id: "2",
    image: "https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=720&q=80",
    title: "Education Support",
    alt: "A classroom with rows of desks",
  },
  {
    _id: "3",
    image: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=720&q=80",
    title: "Healthcare Support",
    alt: "A healthcare worker with a patient",
  },
  {
    _id: "4",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=720&q=80",
    title: "Child Welfare",
    alt: "Children together outdoors",
  },
  {
    _id: "5",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=720&q=80",
    title: "Community Support",
    alt: "A group working together at a table",
  },
  {
    _id: "6",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=720&q=80",
    title: "Child Development",
    alt: "A child smiling outdoors",
  },
  {
    _id: "7",
    image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=720&q=80",
    title: "Environment",
    alt: "Green plants",
  },
  {
    _id: "8",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=720&q=80",
    title: "Volunteers",
    alt: "Volunteers at a community event",
  },
  {
    _id: "9",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=720&q=80",
    title: "Nature",
    alt: "An open landscape",
  },
];

export default function Gallery() {

  // States
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Gallery API
  useEffect(() => {
    let isMounted = true;

    const fetchPrograms = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await publicService.getGallery();

        // console.log("Gallery API Response:", response);

        // Handle Axios response or direct response
        const result = response?.data ?? response;

        // console.log("Gallery API Result:", result);

        // Extract gallery array
        const galleryData = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.gallery)
          ? result.gallery
          : Array.isArray(result)
          ? result
          : [];

        if (!isMounted) return;

        if (result?.success === false) {
          throw new Error(
            result.message || "Failed to load gallery."
          );
        }

        setPrograms(
          galleryData.length > 0
            ? galleryData
            : defaultPrograms
        );

      } catch (err) {

        if (isMounted) {
          setPrograms(defaultPrograms);

          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load gallery."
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
      id="gallery"
      className="home-section home-section--tinted"
      aria-labelledby="gallery-title"
    >
      <div className="home-wrap">

        <h2 id="gallery-title">Gallery</h2>

        {loading && (
          <p className="text-center">
            Loading gallery...
          </p>
        )}

        {error && (
          <p className="text-center text-danger">
            {error}
          </p>
        )}

        {!loading && (
          <ul
            className="home-gallery"
            tabIndex={0}
            aria-label="Gallery photos"
          >
            {programs.map((item, index) => {
              const imageUrl =
                item.image ||
                item.imageUrl ||
                item.photo ||
                "";

              return (
                <li key={item._id || item.id || index}>
                  <img
                    src={imageUrl}
                    alt={
                      item.alt ||
                      item.title ||
                      item.programName ||
                      "Gallery photo"
                    }
                    loading="lazy"
                    decoding="async"
                  />
                </li>
              );
            })}
          </ul>
        )}

      </div>
    </section>
  );
}

