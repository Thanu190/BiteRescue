import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/common/Button';
import heroImg from '../../assets/hero-redistribution.jpg';
import styles from './LandingPage.module.css';

const SAMPLE_STATS = [
  { label: 'Meals redistributed', value: '12,480+' },
  { label: 'Active food donors', value: '68' },
  { label: 'Verified NGO partners', value: '34' },
];

const STEPS = [
  {
    number: '01',
    title: 'Donors list surplus food',
    description: 'Log food details, quantity and pickup window.',
  },
  {
    number: '02',
    title: 'NGOs request a pickup',
    description: 'Browse nearby listings and confirm collection.',
  },
  {
    number: '03',
    title: 'Food reaches its next destination',
    description: 'Coordinate handoff and mark pickup complete.',
  },
];

export function LandingPage() {
  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>Surplus Food Coordination</span>
            <h1 className={styles.headline}>Good food deserves a second destination.</h1>
            <p className={styles.subhead}>
              FoodLoop connects surplus food from restaurants, canteens and local businesses with
              organizations that can put it to good use.
            </p>
            <div className={styles.heroActions}>
              <Link to="/register?role=donor">
                <Button size="lg" variant="primary">
                  Start donating
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/register?role=ngo">
                <Button size="lg" variant="secondary">
                  Find food for your NGO
                </Button>
              </Link>
            </div>
          </div>

          <div className={styles.heroMedia}>
            <div className={styles.imageFrame}>
              <img
                src={heroImg}
                alt="Insulated meal boxes, fresh seasonal vegetables and bread crates prepared for community collection"
                className={styles.heroImage}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Restrained Demo Stats Strip */}
      <section className={styles.statsSection} aria-label="Illustrative platform metrics">
        <div className="container">
          <div className={styles.statsGrid}>
            {SAMPLE_STATS.map((stat) => (
              <div key={stat.label} className={styles.statItem}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
          <p className={styles.statsNote}>Sample demonstration metrics</p>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>How it works</span>
            <h2 className={styles.sectionTitle}>From kitchen counter to community table.</h2>
          </div>

          <div className={styles.stepsGrid}>
            {STEPS.map((step) => (
              <div key={step.number} className={styles.stepItem}>
                <span className={styles.stepNumber}>{step.number}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Separate Pathways: Donors & NGOs */}
      <section className={styles.pathwaysSection}>
        <div className={`container ${styles.pathwaysGrid}`}>
          <div id="for-donors" className={styles.pathwayBlock}>
            <span className={styles.sectionTag}>For donors</span>
            <h2 className={styles.pathwayTitle}>List surplus food before it goes to waste.</h2>
            <p className={styles.pathwayDesc}>
              For restaurants, canteens, bakeries and grocery stores.
            </p>
            <div className={styles.pathwayAction}>
              <Link to="/register?role=donor">
                <Button variant="primary">Become a donor</Button>
              </Link>
            </div>
          </div>

          <div id="for-ngos" className={`${styles.pathwayBlock} ${styles.pathwayNgo}`}>
            <span className={styles.sectionTag}>For NGOs</span>
            <h2 className={styles.pathwayTitle}>Discover food nearby and schedule pickups.</h2>
            <p className={styles.pathwayDesc}>
              For community kitchens, shelters and nonprofit teams.
            </p>
            <div className={styles.pathwayAction}>
              <Link to="/register?role=ngo">
                <Button variant="secondary">Join as an NGO</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA / About */}
      <section id="about" className={styles.closingSection}>
        <div className={`container ${styles.closingInner}`}>
          <div>
            <h2 className={styles.closingTitle}>Ready to coordinate your next surplus pickup?</h2>
            <p className={styles.closingDesc}>
              Built around simple coordination between local kitchens and nonprofits.
            </p>
          </div>
          <div className={styles.closingActions}>
            <Link to="/register">
              <Button size="lg" variant="primary">
                Get started
              </Button>
            </Link>
            <Link to="/signin">
              <Button size="lg" variant="secondary">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
