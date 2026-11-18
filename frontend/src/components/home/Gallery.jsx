const photos = [
  { id: "1600891964599-f61ba0e24092", alt: "A meal served at a table" },
  { id: "1588072432836-e10032774350", alt: "A classroom with rows of desks" },
  { id: "1584515933487-779824d29309", alt: "A healthcare worker with a patient" },
  { id: "1509099836639-18ba1795216d", alt: "Children together outdoors" },
  { id: "1522202176988-66273c2fd55f", alt: "A group working together at a table" },
  { id: "1503454537195-1dcabb73ffb9", alt: "A child smiling outdoors" },
  { id: "1501004318641-b39e6451bec6", alt: "Green plants" },
  { id: "1593113598332-cd288d649433", alt: "Volunteers at a community event" },
  { id: "1500530855697-b586d89ba3ee", alt: "An open landscape" },
];

export default function Gallery() {
  return (
    <section id="gallery" className="home-section home-section--tinted" aria-labelledby="gallery-title">
      <div className="home-wrap">
        <h2 id="gallery-title">Gallery</h2>
        <ul className="home-gallery" tabIndex={0} aria-label="Gallery photos">
          {photos.map(({ id, alt }) => (
            <li key={id}>
              <img
                src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=720&q=80`}
                alt={alt}
                loading="lazy"
                decoding="async"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
