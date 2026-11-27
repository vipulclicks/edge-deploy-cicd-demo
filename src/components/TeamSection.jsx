import { TEAM_MEMBERS } from '../data/pipelineStages';

export default function TeamSection() {
  return (
    <section id="team" className="section section-alt">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Team</p>
          <h2>Project Contributors</h2>
          <p className="section-subtitle">
            Subject: <strong>Fog and Edge Computing</strong>
          </p>
        </div>

        <div className="team-grid">
          {TEAM_MEMBERS.map((member) => (
            <article key={member.name} className="team-card">
              <div className="team-avatar" aria-hidden="true">
                {member.name
                  .split(' ')
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join('')}
              </div>
              <h3>{member.name}</h3>
              <p className="team-role">{member.role}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
