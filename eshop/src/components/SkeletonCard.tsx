import './SkeletonCard.css'

// Shimmer placeholder shown while the grid "loads", instead of a blank flash.
export function SkeletonCard() {
  return (
    <div className="skel" aria-hidden="true">
      <div className="skel-media shimmer" />
      <div className="skel-body">
        <div className="skel-line shimmer" style={{ width: '40%', height: 10 }} />
        <div className="skel-line shimmer" style={{ width: '85%', height: 16 }} />
        <div className="skel-line shimmer" style={{ width: '55%', height: 12 }} />
        <div className="skel-row">
          <div className="skel-line shimmer" style={{ width: '45%', height: 12 }} />
          <div className="skel-line shimmer" style={{ width: 96, height: 32, borderRadius: 10 }} />
        </div>
      </div>
    </div>
  )
}
