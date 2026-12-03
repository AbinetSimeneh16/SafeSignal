export default function ModulePlaceholder({ title, ownerHint }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <p>{ownerHint}</p>
    </section>
  );
}
