import peek from '../../assets/images/peek.webp'

export default function EmptyState({ title, children, actions, image = peek }) {
  return (
    <div className="empty card">
      <img src={image} alt="" />
      <h2>{title}</h2>
      <p>{children}</p>
      {actions && <div className="button-row">{actions}</div>}
    </div>
  )
}
