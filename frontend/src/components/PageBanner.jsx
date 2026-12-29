export default function PageBanner({ title, children }) {
  return (
    <header className="page-banner">
      <h1>{title}</h1>
      <p aria-live="polite">{children}</p>
    </header>
  )
}
