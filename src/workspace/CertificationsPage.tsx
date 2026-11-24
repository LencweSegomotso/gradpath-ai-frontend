import { useState } from 'react';
import { Award, BookOpen, ExternalLink, GraduationCap } from 'lucide-react';
import { Card, PageHeader } from '@/workspace/ui';
import { useWorkspace } from '@/workspace/WorkspaceContext';
import { CERTIFICATIONS, type CertStatus } from '@/services/learningResources';

const STATUS_ORDER: CertStatus[] = ['Planned', 'In progress', 'Completed'];

export function CertificationsPage() {
  const { state, update } = useWorkspace();
  const [openId, setOpenId] = useState<string | null>(null);
  const records = state.certifications ?? [];

  const save = (name: string, organisation: string, patch: Partial<(typeof records)[number]>) => {
    const existing = records.find((record) => record.certificationName === name);
    const next = existing
      ? records.map((record) => record.certificationName === name ? { ...record, ...patch } : record)
      : [...records, { certificationName: name, organisation, status: 'Planned' as CertStatus, ...patch }];
    update({ certifications: next, activity: [`Certification tracker updated: ${name}`, ...state.activity] });
  };

  const statusOf = (name: string) => records.find((record) => record.certificationName === name);

  return <>
    <PageHeader eyebrow="Development" title="Certification tracker" description="Plan, track and record professional certifications. GradPath AI never issues certificates — completion is always verified by the issuing organisation." />
    <div className="stats-grid">
      {STATUS_ORDER.map((status) => (
        <Card className="stat-card" key={status}>
          <div className="stat-icon purple"><Award size={18} /></div>
          <div><span>{status}</span><strong>{records.filter((record) => record.status === status).length}</strong><small>{status === 'Completed' ? 'Recorded certifications' : 'Certifications'}</small></div>
        </Card>
      ))}
    </div>
    <div className="dashboard-grid">
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Catalogue</span><h3>Recommended certifications</h3></div><GraduationCap size={20} className="heading-icon" /></div>
        <p className="card-copy">Curated from the skills gaps in your latest CV analysis and your selected career. Mark any certification as planned to start tracking it — records are saved to your account only.</p>
      </Card>
    </div>
    <div className="history-layout">
      <Card>
        <div className="card-heading"><div><span className="eyebrow">All certifications</span><h3>From verified providers</h3></div><Award size={20} className="heading-icon" /></div>
        {CERTIFICATIONS.map((certification) => {
          const record = statusOf(certification.name);
          const isOpen = openId === certification.name;
          return (
            <div className={`history-row ${record ? 'selected' : ''}`} key={`${certification.organisation}-${certification.name}`}>
              <button className="history-row" onClick={() => setOpenId(isOpen ? null : certification.name)}>
                <div className="list-icon"><Award size={16} /></div>
                <div><strong>{certification.name}</strong><small>{certification.organisation} · {certification.category}</small></div>
                <span>{record?.status ?? '—'}</span>
              </button>
              {isOpen && (
                <div className="cert-detail">
                  <dl className="detail-grid">
                    <div><span>Issuing organisation</span><strong>{certification.organisation}</strong></div>
                    <div><span>Credential category</span><strong>{certification.category}</strong></div>
                    <div><span>Preparation</span><strong>{certification.pricing === 'Free' ? 'Free preparation' : certification.pricing === 'Paid' ? 'Paid preparation' : 'Check provider for current pricing'}</strong></div>
                    <div><span>Skills validated</span><strong>{certification.skillsValidated.join(', ')}</strong></div>
                    <div><span>Relevant careers</span><strong>{certification.careerPaths.join(', ')}</strong></div>
                    {certification.prerequisites && <div><span>Prerequisites</span><strong>{certification.prerequisites}</strong></div>}
                    {record?.status === 'Completed' && <div><span>Completed on</span><strong>{record.completedAt ?? 'Date not recorded'}</strong></div>}
                    {record?.verificationUrl && <div><span>Verification URL</span><strong>{record.verificationUrl}</strong></div>}
                  </dl>
                  <div className="result-actions">
                    <a className="button secondary" href={certification.url} target="_blank" rel="noopener noreferrer">Official certification page <ExternalLink size={14} /></a>
                    <a className="button ghost" href={certification.prepUrl} target="_blank" rel="noopener noreferrer">Official preparation <BookOpen size={14} /></a>
                  </div>
                  <div className="filter-bar">
                    <select value={record?.status ?? ''} onChange={(event) => save(certification.name, certification.organisation, { status: event.target.value as CertStatus })} aria-label={`Track ${certification.name}`}>
                      <option value="">Track this certification…</option>
                      {STATUS_ORDER.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                    {record?.status === 'Completed' && (
                      <input type="date" value={record.completedAt?.slice(0, 10) ?? ''} onChange={(event) => save(certification.name, certification.organisation, { completedAt: event.target.value })} aria-label="Completion date" />
                    )}
                  </div>
                  {record && record.status === 'Completed' && (
                    <label className="field-label">Verification URL<input type="url" placeholder="Link the provider's verification page" value={record.verificationUrl ?? ''} onChange={(event) => save(certification.name, certification.organisation, { verificationUrl: event.target.value })} /></label>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </div>
  </>;
}
