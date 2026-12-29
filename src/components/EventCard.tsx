import type { CampusEvent } from '../types'

type EventCardProps = {
  event: CampusEvent
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="card event-card">
      <p className="event-date">
        {event.date} · {event.time}
      </p>
      <h3>{event.title}</h3>
      <p className="post-body">{event.blurb}</p>
      <dl className="event-meta">
        <div>
          <dt>Place</dt>
          <dd>{event.place}</dd>
        </div>
        <div>
          <dt>Host</dt>
          <dd>{event.host}</dd>
        </div>
        <div>
          <dt>Roster</dt>
          <dd>{event.spots}</dd>
        </div>
      </dl>
    </article>
  )
}
