import { Link } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <EmptyState title="Page not found" actions={<Link to="/" className="btn btn-primary">Go to dashboard</Link>}>
      The address does not match any page in ResaleRig.
    </EmptyState>
  )
}
