import { Eye, Target } from 'lucide-react';
import { CORE_VALUES } from '@/landing/landingContent';

const ABOUT_IMAGE_URL = 'https://images.pexels.com/photos/7972949/pexels-photo-7972949.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export function AboutSection() {
  return (
    <section className="lp-section" id="about">
      <div className="lp-container lp-about">
        <div className="lp-about-copy">
          <span className="lp-eyebrow">About GradPath AI</span>
          <h2>Bridging the gap between education and employment.</h2>
          <p>GradPath AI is an AI-powered career guidance platform designed to help university students and recent graduates make informed career decisions.</p>
          <p>Many students complete their qualifications without having a clear understanding of which career opportunities match their skills or what additional competencies they need to develop.</p>
          <p>GradPath AI addresses this challenge by bringing together career assessment, CV analysis, skills gap identification and personalized learning roadmaps in one platform.</p>
          <div className="lp-mission-grid">
            <div className="lp-mission-card">
              <span className="lp-mission-icon"><Target size={20} /></span>
              <h3>Our Mission</h3>
              <p>To empower students and graduates with intelligent career insights and structured development pathways that support their transition from education into the professional world.</p>
            </div>
            <div className="lp-mission-card">
              <span className="lp-mission-icon"><Eye size={20} /></span>
              <h3>Our Vision</h3>
              <p>To make personalized, accessible and data-informed career guidance available to students and graduates.</p>
            </div>
          </div>
          <div className="lp-values">
            <h3>Our Core Values</h3>
            <ul>
              {CORE_VALUES.map((value) => (
                <li key={value}>{value}</li>
              ))}
            </ul>
          </div>
        </div>
        <figure className="lp-about-figure">
          <img src={ABOUT_IMAGE_URL} alt="Students studying together with a laptop on a university campus" loading="lazy" />
        </figure>
      </div>
    </section>
  );
}
