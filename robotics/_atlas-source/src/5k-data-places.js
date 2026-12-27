/* Head offices checked on 26 December 2026, each on the company's own site unless noted.
   A company whose own pages and the directories disagree (UNIT AI, Axis Robotics, Xook) stays without a city. */
{
  const HQ = {
    /* moved or listed wrongly before */
    'micro1': 'San Francisco, CA',            /* micro1.ai/legal/privacy-policy */
    'Luma AI': 'Redwood City, CA',            /* lumalabs.ai/careers */
    'Rhoda AI': 'Sunnyvale, CA',              /* own job board: every US opening is there */
    '1X': 'San Carlos, CA',                   /* 1x.tech/about */
    'Dexmate': 'Fremont, CA',                 /* dexmate.com/terms-of-use */
    'Lambda': 'San Jose, CA',                 /* lambda.com/contact */
    'Posha': 'San Mateo, CA',                 /* posha.com/terms-of-use */
    'Aseon Labs': 'Menlo Park, CA',           /* aseon.com/press */
    'RobCo': 'Munich, Germany / Austin, TX',  /* rob.co/company/robco-gmbh */
    /* had no city */
    'MetAI': 'Taipei, Taiwan',                /* met-ai.com/en/contact-us */
    'August Robotics': 'Las Vegas, NV',       /* augustrobotics.com/about-us */
    'Aformic': 'Gliwice, Poland',             /* aformic.com/contact */
    'Machenta': 'London, UK',                 /* machenta.com/contact */
    'Westmag': 'South San Francisco, CA',     /* own job board */
    'Config': 'San Jose, CA',                 /* config.inc */
    'All3': 'Zug, Switzerland',               /* all3.com/imprint */
    'Upside Robotics': 'Waterloo, Canada',    /* linkedin.com/company/upside-robotics */
    'Verne Robotics': 'San Francisco, CA',    /* jobs.ashbyhq.com/Verne */
    'Loombotic': 'Austin, TX',                /* betakit.com, Y Combinator profile */
    'General Compute': 'San Francisco, CA',   /* sacra.com/c/general-compute */
    'Minerva Humanoids': 'San Francisco, CA', /* press release at via.ritzau.dk */
    'Acumino': 'Mountain View, CA / Boston, MA', /* acumino.ai lists both */
    'ANSCER Robotics': 'Bengaluru, India',    /* anscer.com/contact-us */
    'hosted.ai': 'Fremont, CA',               /* hosted.ai privacy policy */
    'Parallax Worlds': 'San Francisco, CA',   /* parallaxworlds.com/privacy */
    'Physicl': 'New York, NY',                /* physicl.ai/legal */
    'Maxinsights': 'Santa Clara, CA',         /* theaiinsider.tech, 23 October 2026 */
    'Embedd': 'London, UK',                   /* embedd.it/privacy-policy */
    'Netris': 'Santa Clara, CA',              /* netris.io */
    'HrdWyr': 'Bengaluru, India',             /* hrdwyr.com */
    'Crewline AI': 'Buda, TX',                /* crewline.ai/contact */
    'Algorized': 'Campbell, CA',              /* algorized.com/privacy-policy */
    'Persim Labs': 'Redwood City, CA',        /* persimlabs.ai/join */
    'Deus Robotics': 'Palo Alto, CA',         /* deusrobotics.com/privacy-policy */
    'coprod': 'Ecublens, Switzerland',        /* coprod.co/privacy */
    'Ubitium': 'Düsseldorf, Germany',         /* ubitium.com/imprint */
    'Destro AI': 'Brooklyn, NY',              /* destroai.com/contact */
    'Cytronic': 'Concord, CA',                /* careers.cytronic.ai */
    'Theker': 'Barcelona, Spain',             /* theker.ai/privacy-policy */
    'Anvil Robotics': 'San Francisco, CA',    /* anvil.bot/careers */
    'Efficient Computer': 'Pittsburgh, PA',   /* efficient.computer/contact */
    'Tigris Data': 'Sunnyvale, CA'            /* tigrisdata.com service terms */
  };
  for (const c of COMPANIES) {
    if (HQ[c[0]]) { c[1] = HQ[c[0]]; if (CODATA[c[0]]) CODATA[c[0]].hq = c[1]; }
    if (c[0] === 'UNIT AI') c[7] = 'https://www.unitai.co/';
  }
  const NOTES = {
    'RobCo': [['У жовтні 2026 RobCo отримала нові гроші за оцінки понад $1 млрд. Суму не названо.', 'In October 2026 RobCo took new money at a valuation above $1B. The amount was not disclosed.'], 'https://www.munich-startup.de/en/news/robco-achieves-unicorn-status-and-raises-new-capital'],
    'microagi': [['У грудні 2026 преса писала про перемовини на понад $100 млн за оцінки понад $1,1 млрд. Закриття не оголошено.', 'In December 2026 the press reported talks to raise over $100M at a valuation above $1.1B. No closing has been announced.'], 'https://dealroom.co/news/180431-microagi-seeks-100m-at-1-1b-valuation-months-after-record-seed/']
  };
  for (const k in NOTES) if (CODATA[k]) { CODATA[k].note = NOTES[k][0]; CODATA[k].noteSrc = NOTES[k][1]; }
  for (const k in SECTORS) for (const r of SECTORS[k]) if (r.maker === 'Posha') r.hq = 'San Mateo, USA';
}
